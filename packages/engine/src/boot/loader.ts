import type { BootTask } from './controller.js';
import type { MountedCatalog } from '../resources/catalog.js';
import type { StoryOptions } from '../runtime/advance.js';
import type { parser, Scene } from '../runtime/commands.js';
import { parseConfig } from '../runtime/config.js';
import { readScene, type StorySource } from '../runtime/scenes.js';
import type { Saves } from '../storage/saves.js';

interface Loader {
  initialize(task: BootTask, saves: Saves, directory?: string): Promise<Scene>;
  readonly catalog: MountedCatalog | null;
  read(id: string, directory?: string): Promise<Scene>;
  dispose(): void;
}

export function createLoader(options: StoryOptions, reader: ReturnType<typeof parser>): Loader {
  let mounted: MountedCatalog | null = null;
  let source: StorySource | undefined;

  async function initialize(task: BootTask, saves: Saves, directory?: string) {
    const provider = options.source;
    let candidate: MountedCatalog | undefined;
    let story: StorySource;
    if ('mount' in provider) {
      candidate = await provider.mount(task);
      task.onCancel(() => candidate?.dispose());
      task.assertCurrent();
      story = candidate;
      task.report({ phase: 'initialize', completed: 0 });
    } else {
      story = provider;
    }

    const config = options.config ?? (candidate?.has('config.txt') ? 'config.txt' : undefined);
    const raw = config ? await story.readText(config, task) : '';
    task.assertCurrent();
    const defaults = { ...parseConfig(reader, raw), ...options.globals };
    const sourceId = 'mount' in provider ? provider.gameId : undefined;
    const gameKey = options.gameKey ?? String(defaults.Game_key ?? sourceId ?? 'openvn');
    await saves.initialize(gameKey, defaults, () => task.cancelled);
    task.assertCurrent();
    const scene = await readScene(story, reader, options.entry ?? 'start.txt', task, directory);
    task.assertCurrent();
    if (candidate) {
      await options.prepareTitle?.(candidate, task);
      task.assertCurrent();
      await candidate.activate();
      task.assertCurrent();
      mounted = candidate;
    }
    source = story;
    return scene;
  }

  return {
    initialize,
    get catalog() {
      return mounted;
    },
    async read(id: string, directory?: string) {
      if (!source) {
        throw Error('Story not initialized');
      }
      return readScene(source, reader, id, undefined, directory);
    },
    dispose() {
      mounted?.dispose();
      mounted = null;
      source = undefined;
    },
  };
}
