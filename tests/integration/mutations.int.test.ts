/**
 * @fileoverview Mutation contracts against an isolated SQLite roster.
 * @module tests/integration/mutations.int.test
 */
import { z } from '@cyanheads/mcp-ts-core';
import { runToolContract } from '@cyanheads/mcp-ts-core/testing';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { checkIn } from '@/mcp-server/tools/definitions/check-in.tool.js';
import { checkOut } from '@/mcp-server/tools/definitions/check-out.tool.js';
import { getWorkerStore } from '@/services/worker-store/worker-store.js';
import { db, notify, workers } from '../worker-fixture.js';

beforeEach(() => workers.clear());
afterEach(() => {
  vi.useRealTimers();
});

function text(result: Awaited<ReturnType<typeof runToolContract>>) {
  return result.content.flatMap((block) => (block.type === 'text' ? [block.text] : [])).join('\n');
}

async function join(input: z.input<typeof checkIn.input>) {
  const result = await runToolContract(checkIn, input);
  expect(result.isError).toBeFalsy();
  return { ...checkIn.output.parse(result.structuredContent), text: text(result) };
}

it('retains literal whitespace, JSON file entries and earlier empty summaries', async () => {
  const files = ['a\uD800.ts'];
  const peer = await join({ gist: '  ', files });
  const { workerId } = await join({ gist: 'legacy' });
  getWorkerStore().checkOut('test', workerId, '');
  const updated = await join({ workerId: peer.workerId.toLowerCase(), gist: '  ' });
  expect(updated).toMatchObject({ files, gist: '  ', recentlyFinished: [{ summary: '' }] });
  expect(updated.text).toContain('""');
  const out = await runToolContract(checkOut, { workerId: peer.workerId, summary: '  ' });
  expect(out.structuredContent).toMatchObject({ removed: true, summary: '  ' });
});

it('creates for an empty optional ID and keeps the advertised ASCII pattern', async () => {
  const schema = z.toJSONSchema(checkIn.input, { io: 'input' });
  expect(schema.properties?.workerId).toMatchObject({
    type: 'string',
    pattern: '^[A-Za-z0-9]{6}$',
  });
  expect(schema.required).not.toContain('workerId');
  const peer = await join({ gist: 'existing' });
  const first = await join({ workspace: '', gist: 'new', workerId: '', files: [] });
  expect(first.workspace).toBe('test');
  expect(first.workerId).not.toBe(peer.workerId);
  expect(workers.get(peer.workerId)?.gist).toBe('existing');
  for (const workerId of [' ', 'abſ123', 'ß1234']) {
    expect(checkIn.input.safeParse({ gist: 'bad', workerId }).success).toBe(false);
    expect(checkOut.input.safeParse({ workerId }).success).toBe(false);
  }
  expect(checkOut.input.safeParse({ workerId: '' }).success).toBe(false);
});

it('omits blank summaries on removal, repeat and replay', async () => {
  const peer = await join({ gist: 'peer' });
  const { workerId } = await join({ gist: 'done' });
  for (const removed of [true, false]) {
    const out = await runToolContract(checkOut, { workerId, summary: '' });
    expect(out.structuredContent).toMatchObject({ removed });
    expect(out.structuredContent).not.toHaveProperty('summary');
    expect(text(out)).not.toContain('Summary:');
  }
  const update = await join({ workerId: peer.workerId, gist: 'reading' });
  expect(update.recentlyFinished).toHaveLength(1);
  expect(update.recentlyFinished[0]).not.toHaveProperty('summary');
});

it('repairs only SQLite text fields before echoing them and publishing', async () => {
  const gist = 'fix \uD800🚀\uDC00';
  const repaired = 'fix �🚀�';
  const files = ['x\uD800.ts'];
  const first = await join({ gist, files });
  expect(first).toMatchObject({ gist: repaired, activeWorkers: [{ gist: repaired, files }] });
  expect(first.text).toContain(repaired);
  const peer = await join({ gist: 'peer' });
  notify.mockClear();
  const out = await runToolContract(checkOut, { workerId: first.workerId, summary: gist });
  expect(out.structuredContent).toMatchObject({ removed: true, summary: repaired });
  expect(text(out)).toContain(repaired);
  expect(notify).toHaveBeenCalledTimes(2);
  const update = await join({ workerId: peer.workerId, gist: 'reading' });
  expect(update.recentlyFinished).toMatchObject([{ gist: repaired, summary: repaired, files }]);
  expect(update.text).toContain(repaired);
});

it('advances activity on tied and backward clocks and guards removal atomically', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-02-01T00:00:00.000Z'));
  const { workerId, lastSeenAt } = await join({ gist: 'first', files: ['keep'] });
  await join({ gist: 'peer' });
  const tied = await join({ workerId, gist: 'second' });
  expect(tied.lastSeenAt).toBe('2026-02-01T00:00:00.001Z');
  vi.setSystemTime(new Date('2025-02-01T00:00:00.000Z'));
  const current = await join({ workerId, gist: 'third' });
  expect(current).toMatchObject({
    lastSeenAt: '2026-02-01T00:00:00.002Z',
    checkedInAt: lastSeenAt,
    files: ['keep'],
  });
  notify.mockClear();
  for (const ifLastSeenAt of [lastSeenAt, tied.lastSeenAt, '2030-01-01T00:00:00Z']) {
    const refused = await runToolContract(checkOut, { workerId, ifLastSeenAt, summary: 'cleanup' });
    expect(refused.structuredContent).toMatchObject({
      removed: false,
      stillActive: true,
      summary: 'cleanup',
    });
    expect(text(refused)).toContain('shift://status?workspace=test');
    expect(text(refused)).toMatch(/does not match/);
  }
  expect(notify).not.toHaveBeenCalled();
  expect(getWorkerStore().status('test').recentlyFinished).toEqual([]);
  const guarded = { workerId, ifLastSeenAt: current.lastSeenAt, summary: 'finished' };
  for (const removed of [true, false]) {
    const out = await runToolContract(checkOut, guarded);
    expect(out.structuredContent).toMatchObject({ removed });
    expect(out.structuredContent).not.toHaveProperty('stillActive');
  }
  expect(notify).toHaveBeenCalledTimes(2);
  expect(getWorkerStore().status('test').recentlyFinished).toMatchObject([{ summary: 'finished' }]);
});

it('refuses a blank guard and keeps rows with unknown legacy activity', async () => {
  const { workerId, lastSeenAt } = await join({ gist: 'first' });
  notify.mockClear();
  expect(checkOut.input.safeParse({ workerId, ifLastSeenAt: '' }).success).toBe(false);
  db.exec("UPDATE workers SET gist = 'legacy'");
  const result = await runToolContract(checkOut, { workerId, ifLastSeenAt: lastSeenAt });
  expect(result.structuredContent).toMatchObject({ removed: false, stillActive: true });
  expect(text(result)).not.toMatch(/checked in again/);
  expect(notify).not.toHaveBeenCalled();
  expect(workers.get(workerId)?.gist).toBe('legacy');
});

it('replays by event order across workspaces without exposing pre-join history', async () => {
  vi.useFakeTimers({ toFake: ['Date'] });
  const { workerId } = await join({ gist: 'reader' });
  const patch = { workerId, gist: 'reading' };
  async function depart(gist: string, workspace = 'test') {
    const leaving = await join({ gist, workspace });
    await runToolContract(checkOut, { workerId: leaving.workerId, workspace });
  }
  await depart('one');
  const first = await join(patch);
  expect(first.handoffCursor).toBeTypeOf('number');
  expect(first.text).toContain(`Handoff cursor:** ${first.handoffCursor}`);
  const later = await join({ gist: 'later', afterHandoff: 0 });
  await depart('two');
  await depart('elsewhere', 'other');
  await depart('three');
  for (const id of [workerId, workerId, later.workerId]) {
    const result = await join({
      ...patch,
      workerId: id,
      afterHandoff: id === workerId ? first.handoffCursor : 0,
    });
    expect(result.recentlyFinished.map(({ gist }) => gist)).toEqual(['two', 'three']);
    expect(result.handoffCursor).toBe(first.handoffCursor + 7);
    expect(result.text).not.toContain('No newer handoffs');
  }
  const all = await join(patch);
  expect(all.recentlyFinished.map(({ gist }) => gist)).toEqual(['one', 'two', 'three']);
  const empty = await join({ ...patch, afterHandoff: all.handoffCursor });
  expect(empty.recentlyFinished).toEqual([]);
  expect(empty.text).toContain('No newer handoffs');
  expect(getWorkerStore().status('test').recentlyFinished).toHaveLength(3);
});

it('rejects future cursors before a join or patch changes anything', async () => {
  const first = await join({ gist: 'original', files: ['keep'] });
  const before = workers.get(first.workerId);
  const counter = () => db.prepare('SELECT lastEvent FROM roster_order').get()?.lastEvent;
  const initial = Number(counter());
  notify.mockClear();
  for (const workerId of [undefined, first.workerId]) {
    const result = await runToolContract(checkIn, {
      workerId,
      gist: 'changed',
      files: [],
      afterHandoff: initial + 1,
    });
    expect(result.structuredContent).toMatchObject({
      error: {
        data: {
          reason: 'invalid_handoff_cursor',
          recovery: { hint: expect.stringContaining('afterHandoff') },
        },
      },
    });
    expect(text(result)).toContain('afterHandoff');
    expect(counter()).toBe(initial);
    expect(workers.get(first.workerId)).toEqual(before);
  }
  expect(notify).not.toHaveBeenCalled();
  for (const afterHandoff of [-1, 1.5]) {
    expect(checkIn.input.safeParse({ gist: 'bad', afterHandoff }).success).toBe(false);
  }
});

it('classifies only the writer lock, leaves reads available and allows a single retry', async () => {
  const { workerId } = await join({ gist: 'original' });
  notify.mockClear();
  db.exec("BEGIN IMMEDIATE; UPDATE workers SET gist = 'pending'");
  try {
    const results = [
      await runToolContract(checkIn, { gist: 'blocked' }),
      await runToolContract(checkOut, { workerId }),
    ];
    for (const result of results) {
      expect(result.structuredContent).toMatchObject({
        error: {
          data: {
            reason: 'roster_busy',
            retryable: true,
            recovery: { hint: expect.stringContaining('retry') },
          },
        },
      });
      expect(text(result)).toContain('retry');
    }
    expect(getWorkerStore().status('test').activeWorkers).toMatchObject([{ gist: 'original' }]);
    expect(notify).not.toHaveBeenCalled();
  } finally {
    db.exec('ROLLBACK');
  }
  await join({ gist: 'blocked' });
  const out = await runToolContract(checkOut, { workerId });
  expect(out.structuredContent).toMatchObject({ removed: true });
  expect(notify).toHaveBeenCalledTimes(4);
  expect(getWorkerStore().status('test').recentlyFinished).toMatchObject([{ gist: 'original' }]);
});
