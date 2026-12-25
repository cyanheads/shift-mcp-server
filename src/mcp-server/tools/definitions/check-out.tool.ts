/**
 * @fileoverview shift_check_out tool — end a working session.
 * @module mcp-server/tools/definitions/check-out.tool
 */

import { tool, z } from '@cyanheads/mcp-ts-core';
import { JsonRpcErrorCode } from '@cyanheads/mcp-ts-core/errors';
import { formatProse, literal } from '@/mcp-server/roster-format.js';
import {
  getWorkerStore,
  notifyWorkspace,
  resolveWorkspace,
  statusUri,
  WORKER_ID_PATTERN,
} from '@/services/worker-store/worker-store.js';

/** Only a committed removal leaves a handoff and publishes a roster update. */
export const checkOut = tool('shift_check_out', {
  description:
    'End a working session and leave a handoff for active peers. To clear a confirmed stale claim, pass the lastSeenAt from shift_status as ifLastSeenAt.',
  annotations: { readOnlyHint: false, idempotentHint: true },
  input: z.object({
    workspace: z
      .string()
      .optional()
      .describe(
        'Opaque workspace identifier. Use the same workspace as your check-in; omit for the server default.',
      ),
    workerId: z
      .string()
      .regex(WORKER_ID_PATTERN)
      .toUpperCase()
      .describe('Your six ASCII letter/digit worker ID received at check-in; case is ignored.'),
    // Ordinary optional fields let the framework repair null into an omitted key.
    ifLastSeenAt: z.iso
      .datetime()
      .exactOptional()
      .describe(
        'Copy lastSeenAt from the inspected row to remove the session only on an exact match. Confirm a claim is stale before clearing it.',
      ),
    summary: z
      .string()
      .optional()
      .describe('One sentence about what was accomplished, shared with active peers.'),
  }),
  output: z.object({
    workspace: z.string().describe('Resolved workspace identifier.'),
    statusUri: z.string().describe('Workspace-qualified resource URI for this roster.'),
    removed: z.boolean().describe('Whether an active session was actually removed.'),
    stillActive: z
      .literal(true)
      .optional()
      .describe('The worker remains active because ifLastSeenAt did not match.'),
    workerId: z.string().describe('The requested worker ID.'),
    summary: z.string().optional().describe('The provided session summary.'),
  }),

  errors: [
    {
      reason: 'roster_busy',
      code: JsonRpcErrorCode.ServiceUnavailable,
      when: 'Another writer holds the roster lock.',
      recovery: 'Wait briefly and retry the same call.',
      retryable: true,
      thrownBy: 'service',
    },
  ],

  handler(input, ctx) {
    ctx.signal.throwIfAborted();
    const workspace = resolveWorkspace(input.workspace);
    const uri = statusUri(workspace);
    const summary = input.summary ? input.summary.toWellFormed() : undefined;
    const outcome = getWorkerStore().checkOut(
      workspace,
      input.workerId,
      summary,
      input.ifLastSeenAt,
    );
    ctx.log.info('Worker check-out', { workerId: input.workerId, outcome });
    if (outcome === 'removed') notifyWorkspace(workspace);
    return {
      workerId: input.workerId,
      ...(summary === undefined ? {} : { summary }),
      removed: outcome === 'removed',
      ...(outcome === 'stillActive' ? { stillActive: true as const } : {}),
      workspace,
      statusUri: uri,
    };
  },

  format(result) {
    let text: string;
    if (result.stillActive) {
      text = `Worker ${result.workerId} is still active. ifLastSeenAt does not match the roster. Read \`${result.statusUri}\` or call shift_status and confirm the claim is stale before clearing it.`;
    } else if (result.removed) {
      text = `Checked out Worker ${result.workerId}. Session ended.`;
    } else {
      text = `No active session for Worker ${result.workerId}; already checked out or unknown. Read \`${result.statusUri}\` or call shift_status to inspect active workers.`;
    }
    text += `\nWorkspace: ${literal(result.workspace)}\nStatus: \`${result.statusUri}\`\nRemoved: ${result.removed}`;
    if (result.summary !== undefined) text += `\nSummary: ${formatProse(result.summary)}`;
    return [{ type: 'text', text }];
  },
});
