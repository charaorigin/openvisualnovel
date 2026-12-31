import type { StorageDriver } from '../ports/storage.js';
import type { Lifecycle } from '../session/lifecycle.js';
import { copy } from '../session/immutable.js';
import { SaveKeys } from './keys.js';
import { decodeSave, rejectTemporaryUrls, SaveError, type SaveData } from './codec.js';
import type { PlayerData } from './player.js';

export interface SaveSummary {
  slot: number;
  sceneId: string;
  text: string;
  saveTime: string;
  previewImage: string;
}

export class Repository {
  readonly keys: SaveKeys;

  constructor(
    gameKey: string,
    private readonly driver: StorageDriver,
    private readonly life: Lifecycle,
    private readonly thumbnail?: () => Promise<string>,
  ) {
    this.keys = new SaveKeys(gameKey);
  }

  private async write(key: string, value: unknown) {
    rejectTemporaryUrls(value);
    try {
      await this.driver.setItem(key, value);
    } catch (error) {
      throw new SaveError('WRITE_FAILED', String(error));
    }
  }

  persistPlayer(player: PlayerData) {
    const snapshot = copy(player);
    return this.life.enqueueWrite(() => this.write(this.keys.gameKey, snapshot));
  }

  save(key: string, data: SaveData, capture: boolean) {
    // Reserve the queue position before awaiting an optional thumbnail.
    return this.life.enqueueWrite(async () => {
      if (capture && this.thumbnail) {
        try {
          const image = await this.thumbnail();
          if (!image.startsWith('blob:')) {
            data.previewImage = image;
          }
        } catch {
          data.previewImage = '';
        }
      }
      await this.write(key, data);
    });
  }

  async load(key: string) {
    return decodeSave(await this.driver.getItem(key));
  }

  async list(): Promise<SaveSummary[]> {
    const summaries: SaveSummary[] = [];
    for (const key of await this.driver.keys()) {
      const slot = this.keys.index(key);
      if (slot === null) {
        continue;
      }
      const raw = await this.driver.getItem(key);
      if (raw == null) {
        continue;
      }
      const save = decodeSave(raw);
      summaries.push({
        slot,
        sceneId: save.sceneData.sceneName,
        text: save.nowStageState.showText,
        saveTime: save.saveTime,
        previewImage: save.previewImage,
      });
    }
    return summaries.sort((left, right) => left.slot - right.slot);
  }

  removeQuick() {
    return this.life.enqueueWrite(() => this.driver.removeItem(this.keys.quick));
  }

  clearSlots() {
    return this.life.enqueueWrite(async () => {
      for (const key of await this.driver.keys()) {
        if (this.keys.index(key) !== null) {
          await this.driver.removeItem(key);
        }
      }
    });
  }

  async unlocked() {
    const keys = await this.driver.getItem(this.keys.progress);
    if (!Array.isArray(keys)) {
      return [];
    }
    return keys.filter((key): key is string => typeof key === 'string');
  }

  saveNode(id: string, data: SaveData) {
    return this.life.enqueueWrite(async () => {
      const unlocked = new Set(await this.unlocked());
      await this.write(this.keys.node(id), data);
      unlocked.add(id);
      await this.write(this.keys.progress, [...unlocked]);
    });
  }
}
