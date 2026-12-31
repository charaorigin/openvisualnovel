import { commandName, type Scene, type Stage } from './commands.js';
import type { GameVariables } from './scene.js';
import { sceneId } from './scenes.js';
import { resolve } from './variables.js';

export interface StoryLanguage {
  readonly code: string;
  readonly label: string;
  /** Relative to scene/. Omit for the original script directory. */
  readonly sceneDir?: string;
}

export function storyLanguages(entries: readonly StoryLanguage[] = []) {
  const codes = new Set<string>();
  return Object.freeze(
    entries.map(({ code, label, sceneDir }) => {
      if (!code.trim() || !label.trim() || codes.has(code)) {
        throw Error('Invalid or duplicate language: ' + code);
      }
      codes.add(code);
      if (sceneDir && sceneId(sceneDir + '/start.txt') !== sceneDir + '/start.txt') {
        throw Error('Invalid scene directory: ' + sceneDir);
      }
      return Object.freeze({ code, label, sceneDir });
    }),
  );
}

export function languageFor(languages: readonly StoryLanguage[], code: string) {
  const item = languages.find((entry) => entry.code === code);
  if (!item) throw Error('Unknown language: ' + code);
  return item;
}

// Scene positions are shared by translations, including the return addresses of calls.
export function checkTranslation(original: Scene, translated: Scene) {
  const lines = translated.sentenceList;
  const aligned =
    original.sentenceList.length === lines.length &&
    original.sentenceList.every((line, index) => {
      const next = lines[index];
      if (line.command !== next.command || line.isLineBreakHolder !== next.isLineBreakHolder) {
        return false;
      }
      switch (commandName(line.command)) {
        case 'choose':
          return destinations(line.content) === destinations(next.content);
        case 'label':
        case 'jumpLabel':
        case 'changeScene':
        case 'callScene':
        case 'getUserInput':
          return line.content === next.content;
        default:
          return true;
      }
    });
  if (!aligned) throw Error('Translation does not match scene ' + original.sceneName);
}

function destinations(content: string) {
  return content
    .split(/(?<!\\)\|/)
    .map((part) => part.split(/(?<!\\):/)[1]?.trim())
    .join('|');
}

// Old single-language saves only recorded the next statement. New saves record
// the actual lines so a skipped branch cannot be mistaken for the last speaker.
function legacyLines(scene: Scene, cursor: number, count: number) {
  const lines: number[] = [];
  for (let index = cursor - 1; index >= 0 && lines.length < count; index--) {
    const line = scene.sentenceList[index];
    if (line.isLineBreakHolder) continue;
    const command = commandName(line.command);
    if (command === 'showVars') break;
    if (command === 'say') lines.unshift(index);
  }
  return lines;
}

export function translateDialog(
  stage: Stage,
  scene: Scene,
  cursor: number,
  variables: GameVariables,
  language: string,
) {
  const source = stage.dialogSource;
  const count = stage.currentDialogSegments.length;
  if (!count || source?.language === language || (source && source.scene !== scene.sceneName)) {
    return;
  }
  const lines = source?.lines ?? legacyLines(scene, cursor, count);
  if (lines.length !== count) return;

  const dialogue = (index: number) => {
    const sentence = scene.sentenceList[index];
    if (!sentence || commandName(sentence.command) !== 'say') {
      throw Error('Invalid dialogue position in ' + scene.sceneName);
    }
    return resolve(sentence, variables);
  };
  let speaker = source?.speaker;
  const segments = lines.map((index) => {
    const { content, args } = dialogue(index);
    if (args.clear || args.speaker !== undefined) speaker = index;
    return content;
  });
  if (speaker !== undefined) {
    const { args } = dialogue(speaker);
    stage.showName = args.clear ? '' : String(args.speaker ?? '');
  }
  stage.currentDialogSegments = segments;
  stage.showText = segments.join('');
  stage.dialogSource = { scene: scene.sceneName, language, lines, speaker };
}
