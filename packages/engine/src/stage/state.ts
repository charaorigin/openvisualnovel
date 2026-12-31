import type { GameVariables } from '../runtime/scene.js';
import type { Args, Intent } from '../runtime/commands.js';

export interface Stage {
  GameVar: GameVariables;
  showText: string;
  dialogSource?: { scene: string; language: string; lines: number[]; speaker?: number };
  currentDialogSegments: string[];
  showName: string;
  bgName: string;
  bgm: { src: string; volume: number; enter: number };
  miniAvatar: string;
  isDisableTextbox: boolean;
  enableFilm: string;
  layers: Record<string, Intent>;
}

export function emptyStage(): Stage {
  return {
    GameVar: {},
    showText: '',
    currentDialogSegments: [],
    showName: '',
    bgName: '',
    bgm: { src: '', volume: 100, enter: 0 },
    miniAvatar: '',
    isDisableTextbox: false,
    enableFilm: '',
    layers: {},
  };
}

function layerTarget(args: Args) {
  const explicit = args.target ?? args.id ?? args.figureId;
  if (explicit !== undefined) {
    return String(explicit);
  }
  if (args.left) {
    return 'left';
  }
  if (args.right) {
    return 'right';
  }
  return 'center';
}

export function applyStage(stage: Stage, intent: Intent) {
  const { args, command, content } = intent;
  const target = layerTarget(args);
  let key: string = command;
  switch (command) {
    case 'changeBg':
      stage.bgName = content;
      break;
    case 'bgm':
      stage.bgm = {
        src: content,
        volume: Number(args.volume ?? 100),
        enter: Number(args.enter ?? 0),
      };
      break;
    case 'filmMode':
      stage.enableFilm = content;
      break;
    case 'setTextbox':
      stage.isDisableTextbox = content === 'hide';
      break;
    case 'miniAvatar':
      stage.miniAvatar = content;
      break;
    case 'changeFigure':
    case 'changeFigureDiff':
      key = 'figure:' + target;
      break;
    case 'character':
      key = 'character:' + target;
      break;
    case 'setFilter':
    case 'setTransition':
    case 'setTransform':
    case 'setAnimation':
    case 'setComplexAnimation':
    case 'setTempAnimation':
    case 'applyStyle':
      key += ':' + target;
      break;
    case 'pixiInit':
      for (const name of Object.keys(stage.layers)) {
        if (name.startsWith('pixi:')) {
          delete stage.layers[name];
        }
      }
      break;
    case 'pixiPerform':
      key = 'pixi:' + String(args.id ?? content);
      break;
    default:
      return; // one-shot intents are delivered to the host only
  }
  if (!content && key.startsWith('figure:')) {
    delete stage.layers[key];
  } else {
    stage.layers[key] = intent;
  }
}
