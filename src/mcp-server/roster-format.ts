/**
 * @fileoverview Markdown presentation of active workers and recent departures.
 * @module mcp-server/roster-format
 */
import { escapeMarkdownInline, markdown } from '@cyanheads/mcp-ts-core/utils';
import type { FinishedWorker, WorkerSession } from '@/services/worker-store/worker-store.js';

/** JSON quotes keep an opaque name distinct from delimiters and physical line breaks. */
export function literal(value: string): string {
  return markdown().inlineCode(JSON.stringify(value)).build();
}

/** Commas inside a quoted path are distinct from separators. */
export function formatFiles(files: string[]): string {
  return files.length ? files.map(literal).join(', ') : '—';
}

// GFM splits table cells before parsing code spans, even inside backticks.
function fileCell(files: string[]): string {
  return formatFiles(files).replaceAll('|', '\\|');
}

/** Keep gists and summaries on one line, distinguishing control characters from literal escapes. */
export function formatProse(value: string): string {
  const quoted = JSON.stringify(value).replaceAll('\x7f', '\\u007f');
  return escapeMarkdownInline(
    value === '' || value === '—' || quoted !== `"${value}"` ? quoted : value,
  );
}

/** Format one physical table row per worker, oldest check-in first. */
export function formatWorkersTable(sessions: WorkerSession[]): string {
  if (sessions.length === 0) return 'No agents are currently active.';

  const rows = sessions
    .toSorted((a, b) => a.checkedInAt.localeCompare(b.checkedInAt))
    .map(
      (worker) =>
        `| ${worker.workerId}${worker.orphaned ? ' (orphaned)' : ''} | ${worker.checkedInAt} | ${formatProse(worker.gist)} | ${fileCell(worker.files)} | ${worker.lastSeenAt ?? '—'} |`,
    )
    .join('\n');

  return `| Worker | Checked In | Working On | Files | Last Seen |\n|--------|------------|------------|-------|-----------|\n${rows}`;
}

/** Display departures when the snapshot contains any eligible handoffs. */
export function formatRecentlyFinished(departures: FinishedWorker[]): string {
  if (departures.length === 0) return '';

  const rows = departures
    .map(
      (worker) =>
        `| ${worker.workerId} | ${worker.checkedOutAt} | ${formatProse(worker.gist)} | ${fileCell(worker.files)} | ${worker.summary === undefined ? '—' : formatProse(worker.summary)} |`,
    )
    .join('\n');

  return `\n\n## Recently Finished\n| Worker | Checked Out | Working On | Files | Summary |\n|--------|-------------|------------|-------|---------|\n${rows}`;
}

/** Explain the marker only when a snapshot contains a confirmed orphan. */
export function orphanGuidance(workers: WorkerSession[]): string {
  return workers.some((worker) => worker.orphaned)
    ? '\n\nAn orphaned worker’s server process has exited. Confirm its claim is stale before clearing it with shift_check_out. Pass the observed lastSeenAt as ifLastSeenAt when available to protect a resumed session.'
    : '';
}

/** Render both parts of one committed status snapshot. */
export function formatRoster(
  workspace: string,
  {
    activeWorkers,
    recentlyFinished,
  }: { activeWorkers: WorkerSession[]; recentlyFinished: FinishedWorker[] },
): string {
  return `Workspace: ${literal(workspace)}\n\n## Active Workers (${activeWorkers.length})\n${formatWorkersTable(activeWorkers)}${orphanGuidance(activeWorkers)}${formatRecentlyFinished(recentlyFinished)}`;
}
