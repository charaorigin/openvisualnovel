import type { Checkpoint } from './codec.js';
import type { GameVariables } from '../runtime/scene.js';
import type { Scene, Intent } from '../runtime/commands.js';
import { resolve } from '../runtime/variables.js';
import { choices } from '../runtime/choices.js';
import { SaveError } from './codec.js';

export function restoredRequest(checkpoint: Checkpoint, scene: Scene, globals: GameVariables) {
  const { currentSentenceId, currentLocals } = checkpoint.sceneData;
  if (currentSentenceId > scene.sentenceList.length) {
    throw new SaveError('INVALID_SAVE', 'statement outside scene');
  }
  // Old saves store the next statement and do not have a waiting field.
  const previous = scene.sentenceList[currentSentenceId - 1];
  let command: 'choose' | 'getUserInput' | undefined;
  if (previous?.command === 10) {
    command = 'choose';
  }
  if (previous?.command === 31) {
    command = 'getUserInput';
  }
  if (checkpoint.waiting && checkpoint.waiting !== command) {
    throw new SaveError('INVALID_SAVE', 'request no longer matches script');
  }
  if (!command) {
    return null;
  }
  const scope = { ...globals, ...checkpoint.nowStageState.GameVar, ...currentLocals };
  const { args, content } = resolve(previous, scope);
  if (command === 'choose') {
    choices(content, scope);
  }
  return { command, content, args };
}

export function restoreIntents(checkpoint: Checkpoint): Intent[] {
  const intents: Intent[] = [];
  const { bgm } = checkpoint.nowStageState;
  if (bgm.src) {
    intents.push({ command: 'bgm', content: bgm.src, args: { volume: bgm.volume, enter: 0 } });
  }
  // The committed stage already contains the concatenated text and final transforms.
  // Never run the original script again, especially relative animations.
  if (checkpoint.resume) {
    intents.push(checkpoint.resume);
  }
  return intents;
}
