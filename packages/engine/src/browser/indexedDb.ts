import type { BootTask } from '../boot/controller.js';
import type { StorageDriver } from '../ports/storage.js';
import type { PackCache } from '../resources/preparePack.js';

function database(name: string, stores: string[]) {
  async function open(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(name);
      request.onupgradeneeded = () => {
        for (const store of stores) {
          request.result.createObjectStore(store);
        }
      };
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
  }

  return async function transaction<T>(
    store: string,
    mode: IDBTransactionMode,
    issue: (records: IDBObjectStore) => IDBRequest<T>,
    task?: BootTask,
  ) {
    const db = await open();
    try {
      task?.assertCurrent();
      return await new Promise<T>((resolve, reject) => {
        const tx = db.transaction(store, mode);
        const request = issue(tx.objectStore(store));
        const off = task?.onCancel(() => {
          try {
            tx.abort();
          } catch {
            /* The transaction already committed. */
          }
        });
        tx.oncomplete = () => {
          off?.();
          resolve(request.result);
        };
        tx.onabort = () => {
          off?.();
          reject(tx.error ?? Error('Storage transaction aborted'));
        };
      });
    } finally {
      db.close();
    }
  };
}

// A single record commits the verified pack and its completion marker atomically.
export function indexedPackCache(name = 'openvn-resource-v1'): PackCache {
  const transaction = database(name, ['packs', 'active']);
  return {
    async read(key) {
      const record = await transaction('packs', 'readonly', (store) => store.get(key));
      if (!record?.complete || !Array.isArray(record.files)) {
        return null;
      }
      if (!record.files.every((file: unknown) => file instanceof Blob)) {
        return null;
      }
      return record.files;
    },
    async write(key, files, task) {
      const record = { complete: true, files };
      await transaction('packs', 'readwrite', (store) => store.put(record, key), task);
    },
    async activate(manifest, keys, task) {
      const version = { release: manifest.release, keys };
      await transaction(
        'active',
        'readwrite',
        (store) => store.put(version, manifest.gameId),
        task,
      );
    },
  };
}

// Use the original localForage default database and object store for existing player data.
export function indexedStorage(name = 'localforage', table = 'keyvaluepairs'): StorageDriver {
  const transaction = database(name, [table]);
  return {
    async keys() {
      const keys = await transaction(table, 'readonly', (store) => store.getAllKeys());
      return keys.filter((key): key is string => typeof key === 'string');
    },
    getItem: (key) => transaction(table, 'readonly', (store) => store.get(key)),
    setItem: (key, value) => transaction(table, 'readwrite', (store) => store.put(value, key)),
    async removeItem(key) {
      await transaction(table, 'readwrite', (store) => store.delete(key));
    },
  };
}
