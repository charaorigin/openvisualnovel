import { BootError } from '../boot/controller.js';
import { createPackSource } from '../resources/index.js';
import type { Limits } from '../resources/manifest.js';
import type { PackCache, PackDrivers } from '../resources/preparePack.js';
import { indexedPackCache } from './indexedDb.js';
import { fetchBlob, readLimited } from './streams.js';

export { indexedPackCache, indexedStorage } from './indexedDb.js';

// TypeScript 4.9's DOM library predates the native gzip constructor.
declare const DecompressionStream: {
  new (format: 'gzip'): TransformStream<Uint8Array, Uint8Array>;
};

export interface BrowserOptions {
  manifestUrl: string;
  gameId: string;
  limits?: Partial<Limits>;
  retries?: number;
  concurrency?: number;
  timeoutMs?: number;
  cache?: PackCache;
}

function trustedUrl(path: string, base: string) {
  const url = new URL(path, base);
  // Electron registers a secure app://game origin backed by the local Web build.
  if (location.protocol === 'app:' && location.host === 'game' &&
      url.protocol === 'app:' && url.host === 'game') return url;
  const local = ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname);
  if (url.protocol !== 'https:' && !(local && url.protocol === 'http:')) {
    throw new BootError('manifest', 'HTTPS required outside localhost', undefined, false);
  }
  return url;
}

export function createBrowserResources(options: BrowserOptions) {
  const timeout = options.timeoutMs ?? 30000;
  return createBrowserPackSource({
    ...options,
    async manifest(task) {
      const address = trustedUrl(options.manifestUrl, document.baseURI);
      const { blob, url } = await fetchBlob(address, 8 * 1024 * 1024, task, timeout);
      trustedUrl(url, document.baseURI);
      return { data: JSON.parse(await blob.text()), url };
    },
    async download(url, base, pack, task, progress) {
      const address = trustedUrl(pack.path, new URL(base, url).href);
      const { blob } = await fetchBlob(address, pack.packedBytes, task, timeout, progress);
      return blob;
    },
  });
}

// Other transports use the same cache, integrity checks and bounded gzip decoder.
export function createBrowserPackSource(
  options: Omit<BrowserOptions, 'manifestUrl' | 'timeoutMs'> &
    Pick<PackDrivers, 'manifest' | 'download'>,
) {
  return createPackSource({
    ...options,
    cache: options.cache ?? indexedPackCache(),
    urls: {
      create: (blob) => URL.createObjectURL(blob as Blob),
      revoke: (url) => URL.revokeObjectURL(url),
    },
    async digest(blob) {
      const input = await (blob as Blob).arrayBuffer();
      const digest = await crypto.subtle.digest('SHA-256', input);
      return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join(
        '',
      );
    },
    async unpack(blob, pack, task, progress) {
      if (typeof DecompressionStream === 'undefined') {
        throw new BootError('unpack', 'Native gzip decoder unavailable', pack.id, false);
      }
      const stream = (blob as Blob).stream().pipeThrough(new DecompressionStream('gzip'));
      return readLimited(stream, pack.unpackedBytes, task, progress);
    },
    backoff(task, attempt) {
      return new Promise((resolve) => {
        const timer = setTimeout(() => {
          off();
          resolve();
        }, 150 * 2 ** (attempt - 1));
        const off = task.onCancel(() => {
          clearTimeout(timer);
          resolve();
        });
      });
    },
  });
}
