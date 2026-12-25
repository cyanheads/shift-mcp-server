/**
 * @fileoverview shift_check_in tool — register or update a worker session.
 * @module mcp-server/tools/definitions/check-in.tool
 */

import { tool, z } from '@cyanheads/mcp-ts-core';
import { JsonRpcErrorCode } from '@cyanheads/mcp-ts-core/errors';
import {
  formatFiles,
  formatProse,
  formatRecentlyFinished,
  formatWorkersTable,
  literal,
  orphanGuidance,
} from '@/mcp-server/roster-format.js';
import { activeWorkersSchema, handoffSchema } from '@/mcp-server/roster-output.js';
import {
  getWorkerStore,
  notifyWorkspace,
  resolveWorkspace,
  statusUri,
  WORKER_ID_PATTERN,
} from '@/services/worker-store/worker-store.js';
import { findFileOverlaps } from './file-overlaps.js';

const COORDINATION_PROTOCOL = `## Coordination Protocol
- You are in a multi-agent workspace. Other developers may be modifying files concurrently.
- ALWAYS read the latest version of a file before editing — contents may have changed since your last read.
- Keep your changes focused on your declared scope. If your scope changes significantly, run shift_check_in again with your worker ID to update.
- When your session is complete, run shift_check_out with your worker ID.`;

/** Creates or updates one session and publishes its committed roster change. */
export const checkIn = tool('shift_check_in', {
  description: `This is a multi-agent workspace. Run this tool at the start of every working session to check in and receive coordination instructions. Provide a concise gist of what you're working on and the file paths you expect to modify (if known). If you already have a worker ID from a previous check-in, pass it to update your session.`,
  annotations: { readOnlyHint: false, idempotentHint: false },
  input: z.object({
    workspace: z
      .string()
      .optional()
      .describe(
        'Opaque workspace identifier. Omit to use SHIFT_WORKSPACE or the host project or launch directory’s Git root/cwd. HTTP clients sharing a server must select their project explicitly.',
      ),
    gist: z.string().min(1).describe('Concise description of what you are working on.'),
    files: z
      .array(z.string().min(1))
      .optional()
      .describe(
        'Repo-relative file paths you expect to modify. On update, omit files to keep current claims or pass [] to clear them.',
      ),
    workerId: z
      .preprocess(
        (value) => (value === '' ? undefined : value),
        z.string().regex(WORKER_ID_PATTERN).toUpperCase().optional(),
      )
      .describe(
        'Your worker ID from a previous check-in. Omit on first call to receive a new one. Pass to update your session.',
      ),
    afterHandoff: z
      .int()
      .nonnegative()
      .optional()
      .describe(
        'Return only handoffs after this handoffCursor and your original check-in. Omit for all handoffs since joining. The counter spans all workspaces in this store. Future values fail before any change.',
      ),
  }),
  output: z.object({
    workspace: z.string().describe('Resolved workspace identifier.'),
    statusUri: z.string().describe('Workspace-qualified resource URI for this roster.'),
    workerId: z.string().describe('Your assigned worker ID.'),
    gist: z.string().describe('Your current working gist.'),
    files: z.array(z.string()).describe('Your declared file paths.'),
    checkedInAt: z.string().describe('ISO 8601 timestamp of your check-in.'),
    lastSeenAt: z.string().describe('ISO 8601 timestamp of your most recent check-in.'),
    activeWorkers: activeWorkersSchema,
    overlaps: z
      .array(
        z
          .object({
            file: z.string().describe('Normalized path shared with an active peer.'),
            workerIds: z
              .array(z.string())
              .describe('IDs of active peers that also declared the path.'),
          })
          .describe('One shared file and the peers declaring it.'),
      )
      .describe('Your declared files that active peers have also declared.'),
    recentlyFinished: z
      .array(handoffSchema)
      .describe(
        'Worker handoffs since you joined, filtered to events newer than afterHandoff when supplied.',
      ),
    handoffCursor: z
      .int()
      .describe('Pass as afterHandoff on your next update to skip handoffs through this point.'),
  }),

  enrichment: {
    notice: z
      .string()
      .optional()
      .describe(
        'Coordination protocol and applicable solo, orphan, overlap, and handoff guidance.',
      ),
  },

  errors: [
    {
      reason: 'invalid_handoff_cursor',
      code: JsonRpcErrorCode.ValidationError,
      when: 'afterHandoff exceeds the current event counter.',
      recovery: 'Omit afterHandoff or use a handoffCursor returned by this store.',
      thrownBy: 'service',
    },
    {
      reason: 'roster_busy',
      code: JsonRpcErrorCode.ServiceUnavailable,
      when: 'Another writer holds the roster lock.',
      recovery: 'Wait briefly and retry the same call.',
      retryable: true,
      thrownBy: 'service',
    },
    {
      reason: 'unknown_worker',
      code: JsonRpcErrorCode.NotFound,
      when: 'The supplied workerId has no active session in the selected workspace.',
      recovery:
        'Use your original workspace and your own saved or confirmed workerId. If you cannot confirm it, omit workerId to start a new session. Use shift_status to inspect the roster if your client cannot read resources.',
    },
  ],

  handler(input, ctx) {
    ctx.signal.throwIfAborted();
    const workspace = resolveWorkspace(input.workspace);
    const uri = statusUri(workspace);
    const { session, activeWorkers, recentlyFinished, handoffCursor } = getWorkerStore().checkIn(
      workspace,
      {
        ...input,
        gist: input.gist.toWellFormed(),
      },
    );
    if (!session) {
      throw ctx.fail(
        'unknown_worker',
        `Worker ID ${input.workerId} not found in the selected workspace. Read ${uri} for its roster.\n\n## Active Workers\n${formatWorkersTable(activeWorkers)}${orphanGuidance(activeWorkers)}`,
        ctx.recoveryFor('unknown_worker'),
      );
    }
    ctx.log.info(input.workerId ? 'Worker session updated' : 'Worker checked in', {
      workerId: session.workerId,
    });
    notifyWorkspace(workspace);
    const overlaps = findFileOverlaps(workspace, session, activeWorkers);
    const solo =
      activeWorkers.length === 1
        ? `\n\n${input.workerId ? '' : "You're the first to check in. "}No other agents are currently active.`
        : '';
    const shared = overlaps
      .map(({ file, workerIds }) => `${literal(file)} (${workerIds.join(', ')})`)
      .join('; ');
    const sharedNotice = shared
      ? `\n\nCoordinate with the listed workers before editing shared files: ${shared}.`
      : '';
    const handoffs =
      input.afterHandoff !== undefined && recentlyFinished.length === 0
        ? '\n\nNo newer handoffs for this session.'
        : '';
    ctx.enrich.notice(
      `${COORDINATION_PROTOCOL}${solo}${orphanGuidance(activeWorkers)}${sharedNotice}${handoffs}`,
    );

    return {
      workspace,
      statusUri: uri,
      workerId: session.workerId,
      gist: session.gist,
      files: session.files,
      checkedInAt: session.checkedInAt,
      lastSeenAt: session.lastSeenAt,
      activeWorkers,
      overlaps,
      recentlyFinished,
      handoffCursor,
    };
  },

  format(result) {
    const session = `## Your Session
- **Worker ID:** ${result.workerId}
- **Workspace:** ${literal(result.workspace)}
- **Status:** \`${result.statusUri}\`
- **Gist:** ${formatProse(result.gist)}
- **Files:** ${formatFiles(result.files)}
- **Checked in:** ${result.checkedInAt}
- **Last seen:** ${result.lastSeenAt}
- **Handoff cursor:** ${result.handoffCursor}`;
    const overlapRows = result.overlaps
      .map(({ file, workerIds }) => `- ${literal(file)} · ${workerIds.join(', ')}`)
      .join('\n');
    const overlaps = overlapRows ? `\n\n## Shared Files\n${overlapRows}` : '';

    return [
      {
        type: 'text',
        text: `${session}\n\n## Active Workers\n${formatWorkersTable(result.activeWorkers)}${overlaps}${formatRecentlyFinished(result.recentlyFinished)}`,
      },
    ];
  },
});
