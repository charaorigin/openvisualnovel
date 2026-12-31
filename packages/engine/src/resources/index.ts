import { BootError } from '../boot/controller.js';
import { parseManifest, cacheKey, type Pack } from './manifest.js';
import { catalog, type ResourceBlob, type ResourceProvider } from './catalog.js';
import { runQueue, serialDecoder } from './queue.js';
import { Preparation, type PackDrivers } from './preparePack.js';

async function readCachedPack(drivers: PackDrivers, pack: Pack, key: string) {
  try {
    const blobs = await drivers.cache.read(key);
    if (!blobs || blobs.length !== pack.files.length) {
      return null;
    }
    const complete = pack.files.every((file, index) => blobs[index]?.size === file.size);
    return complete ? blobs : null;
  } catch (error) {
    throw new BootError('cache', String(error), pack.id);
  }
}

export function createPackSource(drivers: PackDrivers): ResourceProvider {
  const concurrency = drivers.concurrency ?? 2;
  if (!Number.isInteger(concurrency) || concurrency < 1 || concurrency > 8) {
    throw Error('Expected concurrency between 1 and 8');
  }
  if (drivers.retries !== undefined && !Number.isInteger(drivers.retries)) {
    throw Error('Expected integer retries');
  }

  return {
    gameId: drivers.gameId,
    async mount(task) {
      const { data, url } = await drivers.manifest(task);
      task.assertCurrent();
      const manifest = parseManifest(data, drivers.gameId, drivers.limits);
      const files = new Map<string, ResourceBlob>();
      const keys = manifest.packs.map((pack) => cacheKey(manifest.gameId, pack));
      const missing: Pack[] = [];

      function index(pack: Pack, blobs: ResourceBlob[]) {
        pack.files.forEach((file, i) => files.set(file.id, blobs[i]));
      }

      task.report({ phase: 'cache', completed: 0 });
      for (const [i, pack] of manifest.packs.entries()) {
        task.assertCurrent();
        const blobs = await readCachedPack(drivers, pack, keys[i]);
        task.assertCurrent();
        if (blobs) {
          index(pack, blobs);
        } else {
          missing.push(pack);
        }
      }

      const preparation = new Preparation(
        drivers,
        task,
        url,
        manifest.base,
        missing,
        serialDecoder(),
      );
      await runQueue(missing, concurrency, task, async (pack) => {
        const blobs = await preparation.prepare(pack);
        task.assertCurrent();
        try {
          await drivers.cache.write(cacheKey(manifest.gameId, pack), blobs, task);
        } catch (error) {
          throw new BootError('cache', String(error), pack.id);
        }
        task.assertCurrent();
        index(pack, blobs);
      });
      task.assertCurrent();
      task.report({ phase: 'mount', completed: files.size, total: files.size, unit: 'files' });
      return catalog(files, drivers.urls, async () => {
        task.assertCurrent();
        try {
          await drivers.cache.activate(manifest, keys, task);
        } catch (error) {
          throw new BootError('mount', String(error));
        }
      });
    },
  };
}
