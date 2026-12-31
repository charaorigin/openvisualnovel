import { copy } from '../session/immutable.js';
import type { Stage, Intent, Scene, Sentence } from '../runtime/commands.js';
import type { SceneManager } from '../runtime/scene.js';
import type { Checkpoint } from './codec.js';

type StoryManager = SceneManager<Sentence, Scene['assetsList'][number]>;

export function capture(
  manager: StoryManager,
  stage: Stage,
  waiting: Intent | null,
  active?: Intent,
): Checkpoint {
  const data = manager.sceneData;
  const sceneName = data.currentScene.sceneName;
  const checkpoint: Checkpoint = {
    nowStageState: copy(stage),
    sceneData: {
      sceneName,
      sceneUrl: sceneName,
      currentSentenceId: data.currentSentenceId,
      currentLocals: copy(data.currentLocals),
      sceneStack: copy(data.sceneStack),
    },
  };
  if (waiting?.command === 'choose' || waiting?.command === 'getUserInput') {
    checkpoint.waiting = waiting.command;
  } else if (active && ['wait', 'playVideo', 'intro', 'say'].includes(active.command)) {
    checkpoint.resume = copy(active);
  }
  return checkpoint;
}
