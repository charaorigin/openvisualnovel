import type { StorageDriver } from '../ports/storage.js';
import { memoryStorage } from '../ports/storage.js';
import type { Lifecycle } from '../session/lifecycle.js';
import type { GameVariables } from '../runtime/scene.js';
import type { Scene } from '../runtime/commands.js';
import { copy, freeze } from '../session/immutable.js';
import { SaveError, type Checkpoint, type SaveData } from './codec.js';
import { playerData, type PlayerData } from './player.js';
import { Repository, type SaveSummary } from './repository.js';

export interface SaveOptions {
  storage?: StorageDriver;
  gameKey?: string;
  thumbnail?(): Promise<string>;
  onStorageError?(error: unknown): void;
  onOptionsChanged?(): void;
  flowchart?: readonly { chart: string; node: string; scene: string }[];
}

export interface SaveActions {
  save(slot: number): Promise<void>;
  load(slot: number): Promise<void>;
  quickSave(): Promise<void>;
  quickLoad(): Promise<void>;
  clearQuickSave(): Promise<void>;
  clearSaves(): Promise<void>;
  listSaves(): Promise<SaveSummary[]>;
  saveNode(chart: string, node: string): Promise<void>;
  loadNode(chart: string, node: string): Promise<void>;
  unlockedNodes(): Promise<string[]>;
  getBacklog(): readonly Checkpoint[];
  rewind(index: number): Promise<void>;
  getPlayerData(): Readonly<PlayerData>;
  updateOptions(values: Record<string, unknown>): Promise<void>;
}

interface Runtime {
  ready(): boolean;
  canSave(): boolean;
  capture(): Checkpoint;
  language(): string | undefined;
  prepare(path: string): Promise<Scene>;
  restore(checkpoint: Checkpoint, scene: Scene): void;
}

export class Saves {
  private readonly storage: StorageDriver;
  private repository!: Repository;
  private backlog: Checkpoint[] = [];
  private generation = 0;
  private backgroundWrite: Promise<void> = Promise.resolve();
  player = playerData(null, {});

  constructor(
    private readonly options: SaveOptions,
    private readonly life: Lifecycle,
    private readonly runtime: Runtime,
  ) {
    this.storage = options.storage ?? memoryStorage();
  }

  async initialize(key: string, defaults: GameVariables, cancelled: () => boolean) {
    const repository = new Repository(key, this.storage, this.life, this.options.thumbnail);
    const saved = await this.storage.getItem(key);
    if (cancelled()) {
      return;
    }
    this.repository = repository;
    this.player = playerData(saved, defaults);
  }

  private requireReady() {
    if (!this.runtime.ready()) {
      throw new SaveError('NOT_READY', 'session');
    }
    return this.repository;
  }

  private snapshot(index = -1): SaveData {
    if (!this.runtime.canSave()) {
      throw new SaveError('SCENE_BUSY', 'cannot save this frame');
    }
    return {
      ...this.runtime.capture(),
      version: 1,
      index,
      saveTime: new Date().toISOString(),
      previewImage: '',
      backlog: copy(this.backlog),
    };
  }

  private track(write: Promise<void>) {
    this.backgroundWrite = write.catch((error) => this.options.onStorageError?.(error));
  }

  flush() {
    return this.backgroundWrite;
  }

  persistPlayer() {
    this.track(this.repository.persistPlayer(this.player));
  }

  get backlogLength() {
    return this.backlog.length;
  }

  remember(checkpoint: Checkpoint) {
    this.backlog.push(checkpoint);
    if (this.backlog.length > 200) {
      this.backlog.shift();
    }
  }

  unlockScene(scene: string) {
    for (const entry of this.options.flowchart ?? []) {
      if (entry.scene !== scene) {
        continue;
      }
      const key = entry.chart + '-' + entry.node;
      this.track(this.repository.saveNode(key, this.snapshot()));
    }
  }

  private async restore(load: () => Promise<SaveData>) {
    this.requireReady();
    const ticket = ++this.generation;
    const valid = () => !this.life.disposed && ticket === this.generation;
    try {
      const save = await load();
      if (!valid()) {
        return;
      }
      // A language change can finish while the save's scene is being fetched.
      let scene: Scene;
      let language: string | undefined;
      do {
        language = this.runtime.language();
        scene = await this.runtime.prepare(save.sceneData.sceneName);
      } while (valid() && language !== this.runtime.language());
      if (!valid()) {
        return;
      }
      const previous = this.backlog;
      this.backlog = save.backlog;
      try {
        this.runtime.restore(save, scene);
      } catch (error) {
        this.backlog = previous;
        throw error;
      }
    } catch (error) {
      if (valid()) {
        throw error;
      }
    }
  }

  readonly actions: SaveActions = {
    save: async (slot) => {
      const store = this.requireReady();
      await store.save(store.keys.slot(slot), this.snapshot(slot), true);
    },
    load: (slot) => this.restore(() => this.repository.load(this.repository.keys.slot(slot))),
    quickSave: async () => {
      const store = this.requireReady();
      await store.save(store.keys.quick, this.snapshot(), false);
    },
    quickLoad: () => this.restore(() => this.repository.load(this.repository.keys.quick)),
    clearQuickSave: async () => this.requireReady().removeQuick(),
    clearSaves: async () => this.requireReady().clearSlots(),
    listSaves: async () => this.requireReady().list(),
    saveNode: async (chart, node) =>
      this.requireReady().saveNode(chart + '-' + node, this.snapshot()),
    loadNode: (chart, node) =>
      this.restore(async () => {
        const id = chart + '-' + node;
        const unlocked = await this.repository.unlocked();
        if (!unlocked.includes(id)) {
          throw new SaveError('INVALID_SAVE', 'locked node');
        }
        return this.repository.load(this.repository.keys.node(id));
      }),
    unlockedNodes: async () => this.requireReady().unlocked(),
    getBacklog: () => freeze(copy(this.backlog)),
    rewind: (index) =>
      this.restore(async () => {
        const checkpoint = this.backlog[index];
        if (!checkpoint) {
          throw new SaveError('INVALID_SAVE', 'backlog index');
        }
        return {
          ...copy(checkpoint),
          version: 1,
          index: -1,
          saveTime: '',
          previewImage: '',
          backlog: this.backlog.slice(0, index + 1),
        };
      }),
    getPlayerData: () => freeze(copy(this.player)),
    updateOptions: async (values) => {
      const repository = this.requireReady();
      const player = copy(this.player);
      Object.assign(player.optionData, copy(values));
      await repository.persistPlayer(player);
      if (!this.life.disposed) {
        this.player.optionData = player.optionData;
        this.options.onOptionsChanged?.();
      }
    },
  };
}
