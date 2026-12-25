/**
 * @fileoverview Inspect the same committed workspace snapshot as the status resources.
 * @module mcp-server/tools/definitions/status.tool
 */
import { tool, z } from '@cyanheads/mcp-ts-core';
import { formatRoster } from '@/mcp-server/roster-format.js';
import { activeWorkersSchema, handoffSchema } from '@/mcp-server/roster-output.js';
import {
  getWorkerStore,
  resolveWorkspace,
  statusUri,
} from '@/services/worker-store/worker-store.js';

/** Inspection never adopts a worker or advances the handoff window. */
export const shiftStatus = tool('shift_status', {
  description:
    'Inspect active workers, file claims and retained handoffs without checking in. Use this to review a workspace before resuming a session or clearing a stale claim.',
  annotations: { readOnlyHint: true },
  input: z.object({
    workspace: z
      .string()
      .optional()
      .describe(
        'Exact workspace key. Omit or send an empty string for the server default. On shared HTTP servers, select the project explicitly.',
      ),
  }),
  output: z.object({
    workspace: z.string().describe('Resolved workspace identifier.'),
    statusUri: z.string().describe('Workspace-qualified resource URI for this roster.'),
    activeWorkers: activeWorkersSchema,
    recentlyFinished: z
      .array(handoffSchema)
      .describe(
        'Handoffs since the oldest active session joined, including ones a later arrival misses at check-in.',
      ),
  }),
  handler(input, ctx) {
    ctx.signal.throwIfAborted();
    const workspace = resolveWorkspace(input.workspace);
    return { workspace, statusUri: statusUri(workspace), ...getWorkerStore().status(workspace) };
  },
  format(result) {
    return [
      {
        type: 'text',
        text: `${formatRoster(result.workspace, result)}\n\nStatus: \`${result.statusUri}\``,
      },
    ];
  },
});
