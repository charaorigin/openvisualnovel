import type { Scene, parser } from './commands.js';
import type { BootTask } from '../boot/controller.js';

export interface StorySource {
  readText(id: string, task?: BootTask): Promise<string>;
}

export function sceneId(path: string) {
  const id = path.replace(/\\/g, '/').replace(/^(?:\.\/)?(?:game\/)?scene\//, '');
  if (
    !id.endsWith('.txt') ||
    id.split('/').some((p) => !p || p === '.' || p === '..') ||
    /[:?#\0]/.test(id)
  ) {
    throw Error('Invalid scene ' + id);
  }
  return id;
}

export async function readScene(
  source: StorySource,
  engineParser: ReturnType<typeof parser>,
  path: string,
  task?: BootTask,
  directory?: string,
): Promise<Scene> {
  const id = sceneId(path);
  const file = directory ? directory + '/' + id : id;
  const raw = await source.readText('scene/' + file, task);
  if (typeof raw !== 'string' || !raw.trim()) {
    throw Error('Missing scene ' + file);
  }
  return engineParser.parse(raw, id, id);
}

export function findLabel(scene: Scene, label: string) {
  return scene.sentenceList.findIndex(
    (sentence) => sentence.command === 14 && sentence.content === label,
  );
}

export function jump(scene: Scene, label: string) {
  const index = findLabel(scene, label);
  if (index < 0) {
    throw Error('Unknown label ' + label);
  }
  return index;
}
