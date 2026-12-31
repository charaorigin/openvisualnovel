import type { BootTask } from '../boot/controller.js';

export interface ResourceBlob {
  readonly size: number;
  text(): Promise<string>;
  slice(start: number, end: number, type: string): ResourceBlob;
}

export interface UrlLease {
  readonly url: string;
  release(): void;
}

export interface Catalog {
  readText(id: string): Promise<string>;
  readJson<T = unknown>(id: string): Promise<T>;
  acquireUrl(id: string): UrlLease;
  has(id: string): boolean;
}

export interface MountedCatalog extends Catalog {
  activate(): Promise<void>;
  dispose(): void;
}

export interface ResourceProvider {
  readonly gameId?: string;
  mount(task: BootTask): Promise<MountedCatalog>;
}

export interface UrlDriver {
  create(blob: ResourceBlob): string;
  revoke(url: string): void;
}

export function catalog(
  files: Map<string, ResourceBlob>,
  urls: UrlDriver,
  activate: () => Promise<void>,
): MountedCatalog {
  const leases = new Map<string, { url: string; references: number }>();

  function get(id: string) {
    const file = files.get(id);
    if (!file) {
      throw Error('Missing resource: ' + id);
    }
    return file;
  }

  return {
    activate,
    has: (id) => files.has(id),
    async readText(id) {
      return get(id).text();
    },
    async readJson<T>(id: string) {
      return JSON.parse(await get(id).text()) as T;
    },
    acquireUrl(id) {
      const file = get(id);
      let entry = leases.get(id);
      if (!entry) {
        entry = { url: urls.create(file), references: 0 };
        leases.set(id, entry);
      }
      entry.references++;
      let released = false;
      return {
        url: entry.url,
        release() {
          if (released || !entry || !leases.has(id)) {
            return;
          }
          released = true;
          entry.references--;
          if (!entry.references) {
            urls.revoke(entry.url);
            leases.delete(id);
          }
        },
      };
    },
    dispose() {
      for (const entry of leases.values()) {
        urls.revoke(entry.url);
      }
      leases.clear();
      files.clear();
    },
  };
}
