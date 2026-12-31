import { BootError, type BootTask } from '../boot/controller.js';
import type { Pack, Manifest, Limits } from './manifest.js';
import type { ResourceBlob, UrlDriver } from './catalog.js';
import type { serialDecoder } from './queue.js';

export interface PackCache {
  read(key: string): Promise<ResourceBlob[] | null>;
  write(key: string, files: ResourceBlob[], task: BootTask): Promise<void>;
  activate(manifest: Manifest, keys: string[], task: BootTask): Promise<void>;
}

export interface PackDrivers {
  gameId: string;
  limits?: Partial<Limits>;
  cache: PackCache;
  urls: UrlDriver;
  manifest(task: BootTask): Promise<{ data: unknown; url: string }>;
  download(
    url: string,
    base: string,
    pack: Pack,
    task: BootTask,
    progress: (bytes: number) => void,
  ): Promise<ResourceBlob>;
  digest(blob: ResourceBlob): Promise<string>;
  unpack(
    blob: ResourceBlob,
    pack: Pack,
    task: BootTask,
    progress: (bytes: number) => void,
  ): Promise<ResourceBlob>;
  backoff?(task: BootTask, attempt: number): Promise<void>;
  retries?: number;
  concurrency?: number;
}

export class Preparation {
  private readonly received = new Map<string, number>();
  private verified = 0;
  private completed = 0;
  private readonly total: number;

  constructor(
    private readonly drivers: PackDrivers,
    private readonly task: BootTask,
    private readonly url: string,
    private readonly base: string,
    private readonly missing: Pack[],
    private readonly decode: ReturnType<typeof serialDecoder>,
  ) {
    this.total = missing.reduce((bytes, pack) => bytes + pack.packedBytes, 0);
  }

  private progress(pack: Pack, received: number) {
    this.task.assertCurrent();
    if (!Number.isSafeInteger(received) || received < 0 || received > pack.packedBytes) {
      throw Error('Invalid download byte count');
    }
    // Each attempt reports an absolute byte count. Resetting to zero removes failed bytes.
    const previous = this.received.get(pack.id) ?? 0;
    this.completed += received - previous;
    this.received.set(pack.id, received);
    this.task.report({
      phase: 'download',
      unit: 'bytes',
      packId: pack.id,
      completed: this.completed,
      total: this.total,
    });
  }

  private async download(pack: Pack) {
    const { task, drivers } = this;
    const retries = Math.min(3, Math.max(0, drivers.retries ?? 1));
    let attempt = 0;
    while (true) {
      let phase: 'download' | 'verify' = 'download';
      this.progress(pack, 0);
      try {
        const blob = await drivers.download(this.url, this.base, pack, task, (count) =>
          this.progress(pack, count),
        );
        task.assertCurrent();
        if (blob.size !== pack.packedBytes) {
          throw Error('Incomplete download');
        }
        this.progress(pack, blob.size);
        phase = 'verify';
        task.report({
          phase,
          packId: pack.id,
          completed: this.verified,
          total: this.missing.length,
          unit: 'packs',
        });
        if ((await drivers.digest(blob)) !== pack.sha256) {
          throw Error('SHA-256 mismatch');
        }
        task.assertCurrent();
        this.verified++;
        task.report({
          phase,
          packId: pack.id,
          completed: this.verified,
          total: this.missing.length,
          unit: 'packs',
        });
        return blob;
      } catch (error) {
        task.assertCurrent();
        if (attempt >= retries || error instanceof BootError) {
          if (error instanceof BootError) {
            throw error;
          }
          throw new BootError(phase, String(error), pack.id);
        }
        attempt++;
        this.progress(pack, 0);
        await drivers.backoff?.(task, attempt);
      }
    }
  }

  async prepare(pack: Pack) {
    const packed = await this.download(pack);
    return this.decode(async () => {
      this.task.assertCurrent();
      const progress = (completed: number) => {
        this.task.assertCurrent();
        if (!Number.isSafeInteger(completed) || completed < 0 || completed > pack.unpackedBytes) {
          throw Error('Invalid output byte count');
        }
        this.task.report({
          phase: 'unpack',
          packId: pack.id,
          completed,
          total: pack.unpackedBytes,
          unit: 'bytes',
        });
      };
      try {
        progress(0);
        const raw =
          pack.codec === 'raw'
            ? packed
            : await this.drivers.unpack(packed, pack, this.task, progress);
        this.task.assertCurrent();
        if (raw.size !== pack.unpackedBytes) {
          throw Error('Invalid unpacked size');
        }
        progress(raw.size);
        return pack.files.map((file) => raw.slice(file.offset, file.offset + file.size, file.mime));
      } catch (error) {
        if (error instanceof BootError) {
          throw error;
        }
        throw new BootError('unpack', String(error), pack.id);
      }
    });
  }
}
