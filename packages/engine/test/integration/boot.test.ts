import { deferred } from '../helpers/deferred';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { expect, it, vi } from 'vitest';
import {
  createPackSource,
  type BootState,
  type PackDrivers,
  type ResourceBlob,
} from '@charaorigin/openvn-engine';
import { sampleRelease } from '../fixtures/packs/samples.mjs';
import { game } from '../helpers/story';

function resources() {
  const { manifest, contents } = sampleRelease();
  const records = new Map<string, ResourceBlob[]>();
  const downloads: string[] = [];
  const activate = vi.fn(async () => {});
  const drivers: PackDrivers = {
    gameId: 'harbor',
    concurrency: 1,
    retries: 0,
    manifest: async () => ({ data: manifest, url: 'https://test.invalid/index.json' }),
    cache: {
      read: async (key) => records.get(key) ?? null,
      async write(key, files) {
        records.set(key, files);
      },
      activate,
    },
    urls: { create: () => 'blob:test', revoke: vi.fn() },
    async download(_url, _base, pack, _task, progress) {
      downloads.push(pack.id);
      const bytes = contents.get(pack.path);
      progress(Math.floor(bytes.length / 2));
      return new Blob([bytes]);
    },
    async digest(blob) {
      const bytes = await (blob as Blob).arrayBuffer();
      return createHash('sha256').update(Buffer.from(bytes)).digest('hex');
    },
    async unpack(blob) {
      const bytes = await (blob as Blob).arrayBuffer();
      return new Blob([gunzipSync(bytes)]);
    },
  };
  return { drivers, records, downloads, activate, manifest };
}

it('keeps verified packs after an interrupted transfer and counts only missing bytes', async () => {
  const { drivers, records, downloads, activate, manifest } = resources();
  const source = createPackSource(drivers);
  const warmup = game(undefined, { source });
  await warmup.boot();
  await warmup.dispose();
  const [settings, story, cover] = records.keys();
  records.set(story, records.get(story)!.slice(0, 1));
  records.delete(cover);
  expect(records.has(settings)).toBe(true);
  downloads.length = 0;
  const download = drivers.download;
  drivers.download = async (...args) => {
    const blob = await download(...args);
    if (args[2].id === 'cover') {
      throw Error('Disconnected');
    }
    return blob;
  };
  const prepareTitle = vi.fn(async () => {});
  const engine = game(undefined, { source, prepareTitle });
  const progress: BootState[] = [];
  engine.bootState.subscribe(() => progress.push(engine.bootState.getSnapshot()));
  await expect(engine.boot()).rejects.toThrow('Disconnected');
  expect(downloads).toEqual(['story', 'cover']);
  expect(activate).toHaveBeenCalledTimes(1);
  expect(engine.resources).toBeNull();
  expect(engine.bootState.getSnapshot()).toMatchObject({
    phase: 'error',
    taskId: 1,
    packId: 'cover',
    error: { at: 'download', retryable: true },
  });
  drivers.download = download;
  await engine.bootState.retry();
  expect(prepareTitle).toHaveBeenCalledTimes(1);
  expect(downloads).toEqual(['story', 'cover', 'cover']);
  expect(activate).toHaveBeenCalledTimes(2);
  const reports = progress.filter((item) => item.phase === 'download');
  for (const report of reports) {
    expect(report.completed).toBeLessThanOrEqual(report.total!);
  }
  expect(reports.at(-1)).toMatchObject({
    taskId: 2,
    total: manifest.packs[2].packedBytes,
    completed: manifest.packs[2].packedBytes,
  });
});

it('blocks interactions during unpack and ignores a late decoder after retry', async () => {
  const { drivers, activate } = resources();
  const unpack = drivers.unpack;
  const entered = deferred();
  const released = deferred();
  drivers.unpack = async (...args) => {
    entered.resolve();
    await released.promise;
    return unpack(...args);
  };
  const prepareTitle = vi.fn(async () => {});
  const engine = game(undefined, { source: createPackSource(drivers), prepareTitle });
  const boot = engine.boot();
  expect(engine.boot()).toBe(boot);
  await entered.promise;
  expect(engine.bootState.getSnapshot().phase).toBe('unpack');
  await expect(engine.start()).rejects.toThrow('not ready');
  await expect(engine.save(0)).rejects.toMatchObject({ code: 'NOT_READY' });
  engine.advance();
  engine.setFast(true);
  expect(engine.getSnapshot()).toMatchObject({ phase: 'idle', fast: false });
  engine.bootState.cancel();
  await boot;
  drivers.unpack = unpack;
  await engine.bootState.retry();
  const ready = engine.bootState.getSnapshot();
  released.resolve();
  await new Promise((resolve) => setImmediate(resolve));
  expect(ready).toMatchObject({ phase: 'ready', taskId: 2 });
  expect(engine.bootState.getSnapshot()).toBe(ready);
  expect(activate).toHaveBeenCalledTimes(1);
  expect(prepareTitle).toHaveBeenCalledTimes(1);
});

it('releases the temporary catalog and keeps the previous version if title preparation fails', async () => {
  const { drivers, activate, downloads } = resources();
  let fail = true;
  const engine = game(undefined, {
    source: createPackSource(drivers),
    async prepareTitle(catalog) {
      if (fail) {
        catalog.acquireUrl('cover.txt');
        throw Error('Title failed');
      }
    },
  });
  await expect(engine.boot()).rejects.toThrow('Title failed');
  expect(drivers.urls.revoke).toHaveBeenCalledWith('blob:test');
  expect(activate).not.toHaveBeenCalled();
  expect(engine.resources).toBeNull();
  fail = false;
  await engine.bootState.retry();
  expect(downloads).toHaveLength(3);
  expect(activate).toHaveBeenCalledTimes(1);
  expect(engine.getSnapshot().phase).toBe('title');
});

it('retries only a damaged pack and removes discarded bytes from progress', async () => {
  const { drivers, downloads, manifest } = resources();
  drivers.retries = 1;
  const digest = drivers.digest;
  drivers.digest = vi.fn(digest).mockResolvedValueOnce('0'.repeat(64));
  const engine = game(undefined, { source: createPackSource(drivers) });
  const reports: number[] = [];
  engine.bootState.subscribe(() => {
    const state = engine.bootState.getSnapshot();
    if (state.phase === 'download') {
      reports.push(state.completed);
    }
  });
  await engine.boot();
  expect(downloads).toEqual(['settings', 'settings', 'story', 'cover']);
  const total = manifest.packs.reduce(
    (bytes: number, pack: { packedBytes: number }) => bytes + pack.packedBytes,
    0,
  );
  expect(Math.max(...reports)).toBe(total);
  expect(reports.at(-1)).toBe(total);
});
