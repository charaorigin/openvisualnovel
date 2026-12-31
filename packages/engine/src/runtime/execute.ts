import { freeze } from '../session/immutable.js';
import { unlockArtwork, updateReadHistory, type PlayerData } from '../storage/player.js';
import { commandName, type Intent, type Scene, type Sentence } from './commands.js';
import type { GameVariables } from './scene.js';
import { evaluate, resolve, scalar } from './variables.js';

export function resolveIntent(sentence: Sentence, variables: GameVariables): Intent | null {
  if (sentence.isLineBreakHolder) {
    return null;
  }

  const { content, args } = resolve(sentence, variables);
  if (args.when !== undefined && !evaluate(String(args.when), variables, true)) {
    return null;
  }

  return freeze({ command: commandName(sentence.command), content, args });
}

export function recordProgress(player: PlayerData, scene: Scene, line: number, intent: Intent) {
  const newlyRead = updateReadHistory(player, scene.sceneName, line, scene.sentenceList.length);
  const { command, args } = intent;
  if (command === 'unlockBgm' || command === 'unlockCg' || args.unlockname) {
    const unlocked = unlockArtwork(player, intent);
    return newlyRead || unlocked;
  }
  return newlyRead;
}

interface VariableScope {
  player: PlayerData;
  locals: GameVariables;
  game: GameVariables;
}

export function assignVariable(intent: Intent, variables: GameVariables, scope: VariableScope) {
  const { content, args } = intent;
  const separator = content.indexOf('=');
  const key = content.slice(0, separator).trim();
  if (separator < 1 || !key) {
    throw Error('Expected variable assignment');
  }

  const value = evaluate(content.slice(separator + 1), variables);
  if (args.global) {
    const managed = scope.player.scriptManagedGlobalVar;
    if (!managed.includes(key)) {
      managed.push(key);
    }
    scope.player.globalGameVar[key] = value;
  } else if (args.local) {
    scope.locals[key] = value;
  } else {
    scope.game[key] = value;
  }
}

export function callArguments(intent: Intent) {
  const locals: GameVariables = {};
  for (const [key, value] of Object.entries(intent.args)) {
    locals[key] = scalar(value);
  }
  const { writeReturnTo } = intent.args;
  return { locals, target: typeof writeReturnTo === 'string' ? writeReturnTo : undefined };
}
