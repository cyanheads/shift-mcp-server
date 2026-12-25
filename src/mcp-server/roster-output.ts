/**
 * @fileoverview Shared output contracts for workspace snapshots and check-ins.
 * @module mcp-server/roster-output
 */
import { z } from '@cyanheads/mcp-ts-core';

/** Legacy sessions may have no activity timestamp or verifiable owner. */
export const activeWorkersSchema = z
  .array(
    z
      .object({
        workerId: z.string().describe('Worker ID.'),
        gist: z.string().describe('What the worker is doing.'),
        files: z.array(z.string()).describe('Declared file paths.'),
        checkedInAt: z.string().describe('ISO 8601 check-in timestamp.'),
        lastSeenAt: z
          .string()
          .optional()
          .describe('ISO 8601 timestamp of the most recent check-in.'),
        orphaned: z.literal(true).optional().describe('The owning server process has exited.'),
      })
      .describe('An active worker session.'),
  )
  .describe('All currently active workers.');

/** Each caller describes its own handoff visibility window. */
export const handoffSchema = z
  .object({
    workerId: z.string().describe('ID of the worker that checked out.'),
    gist: z.string().describe('The departing worker’s last working gist.'),
    files: z.array(z.string()).describe('The departing worker’s last file declarations.'),
    summary: z.string().optional().describe('The worker’s check-out summary, if provided.'),
    checkedOutAt: z.string().describe('ISO 8601 check-out timestamp.'),
  })
  .describe('A worker handoff recorded on check-out.');
