import type { GameVariables } from '../runtime/scene.js';
import type { Stage, Intent } from '../runtime/commands.js';

export function updateDialog(
  stage: Stage,
  intent: Intent,
  variables: GameVariables,
  origin?: { scene: string; language: string; line: number },
) {
  const { args, content, command } = intent;
  const text = command === 'say' ? content : JSON.stringify(variables);
  const segments = args.concat ? [...stage.currentDialogSegments, text] : [text];

  if (origin && command === 'say') {
    const { scene, language, line } = origin;
    const previous = stage.dialogSource?.scene === scene ? stage.dialogSource : undefined;
    const lines = args.concat ? [...(previous?.lines ?? []), line] : [line];
    const speaker = args.clear || args.speaker !== undefined ? line : previous?.speaker;
    stage.dialogSource = { scene, language, lines, speaker };
  } else {
    delete stage.dialogSource;
  }
  stage.currentDialogSegments = segments;
  stage.showText = segments.join('');
  if (command === 'showVars') {
    stage.showName = '展示变量';
  } else if (args.clear) {
    stage.showName = '';
  } else if (args.speaker !== undefined) {
    stage.showName = String(args.speaker);
  }
}

// A concatenation reveals only its new segment. Count Unicode code points, not UTF-16 units.
export function dialogDuration(text: string, delay: number): number {
  return Array.from(text).length * Math.max(0, delay);
}
