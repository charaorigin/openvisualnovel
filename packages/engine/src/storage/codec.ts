import { commands, type Intent } from '../runtime/commands.js';
import { emptyStage, type Stage } from '../stage/state.js';
import type { GameVariables, SceneEntry } from '../runtime/scene.js';
import { sceneId } from '../runtime/scenes.js';
import { copy } from '../session/immutable.js';

export interface Position {
  sceneName: string;
  sceneUrl: string;
  currentSentenceId: number;
  currentLocals: GameVariables;
  sceneStack: SceneEntry[];
}

export interface Checkpoint {
  sceneData: Position;
  nowStageState: Stage;
  waiting?: 'choose' | 'getUserInput';
  resume?: Intent;
}

export interface SaveData extends Checkpoint {
  version: 1;
  saveTime: string;
  previewImage: string;
  index: number;
  backlog: Checkpoint[];
}

export class SaveError extends Error {
  constructor(
    readonly code: 'INVALID_SAVE' | 'SCENE_BUSY' | 'NOT_READY' | 'WRITE_FAILED',
    detail: string,
  ) {
    super(code + ': ' + detail);
  }
}

function invalid(field: string): never {
  throw new SaveError('INVALID_SAVE', field);
}

export function record(value: unknown): Record<string, unknown> {
  if (!value || Array.isArray(value) || typeof value !== 'object') {
    invalid('object');
  }
  return value as Record<string, unknown>;
}

function string(value: unknown): string {
  if (typeof value !== 'string') {
    invalid('string');
  }
  return value;
}

function line(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) {
    invalid('line');
  }
  return value;
}

function primitive(value: unknown) {
  return typeof value === 'string' || typeof value === 'boolean' || Number.isFinite(value);
}

export function variables(value: unknown): GameVariables {
  const values = record(value ?? {});
  for (const item of Object.values(values)) {
    if (primitive(item)) {
      continue;
    }
    if (!Array.isArray(item) || !item.every(primitive)) {
      invalid('variables');
    }
  }
  return copy(values) as GameVariables;
}

function readPosition(value: unknown): Position {
  const data = record(value);
  const sceneName = sceneId(string(data.sceneUrl || data.sceneName));
  const stack = data.sceneStack ?? [];
  if (!Array.isArray(stack) || stack.length > 64) {
    invalid('sceneStack');
  }

  const sceneStack = stack.map((item) => {
    const frame = record(item);
    const id = sceneId(string(frame.sceneUrl || frame.sceneName));
    const entry: SceneEntry = {
      sceneName: id,
      sceneUrl: id,
      continueLine: line(frame.continueLine),
      locals: variables(frame.locals),
    };
    if (frame.writeReturnTo !== undefined) {
      entry.writeReturnTo = string(frame.writeReturnTo);
    }
    return entry;
  });

  return {
    sceneName,
    sceneUrl: sceneName,
    currentSentenceId: line(data.currentSentenceId),
    currentLocals: variables(data.currentLocals),
    sceneStack,
  };
}

function readIntent(value: unknown): Intent {
  const item = record(value);
  const command = commands.find((row) => row.scriptString === item.command)?.scriptString;
  if (!command) {
    invalid('command');
  }
  const args = record(item.args);
  if (!Object.values(args).every(primitive)) {
    invalid('arguments');
  }
  return { command, content: string(item.content), args: copy(args) as Intent['args'] };
}

function resource(value: unknown): string {
  const id = string(value ?? '');
  if (id.startsWith('blob:')) {
    invalid('temporary URL');
  }
  return id.replace(/^\.\/game\//, '');
}

function readStage(value: unknown): Stage {
  const source = record(value);
  const stage = emptyStage();
  stage.GameVar = variables(source.GameVar);
  stage.showText = string(source.showText ?? '');
  if (source.dialogSource !== undefined) {
    const origin = record(source.dialogSource);
    if (!Array.isArray(origin.lines)) invalid('dialogSource.lines');
    stage.dialogSource = {
      scene: sceneId(string(origin.scene)),
      language: string(origin.language),
      lines: origin.lines.map(line),
      speaker: origin.speaker === undefined ? undefined : line(origin.speaker),
    };
  }
  stage.showName = string(source.showName ?? '');
  stage.bgName = resource(source.bgName);
  stage.miniAvatar = resource(source.miniAvatar);
  stage.enableFilm = string(source.enableFilm ?? '');
  stage.isDisableTextbox = source.isDisableTextbox === true;
  if (source.bgm) {
    const bgm = record(source.bgm);
    stage.bgm = {
      src: resource(bgm.src),
      volume: Number(bgm.volume ?? 100),
      enter: Number(bgm.enter ?? 0),
    };
    if (!Number.isFinite(stage.bgm.volume) || !Number.isFinite(stage.bgm.enter)) {
      invalid('bgm');
    }
  }
  const segments = source.currentDialogSegments;
  const previous = string(source.currentConcatDialogPrev ?? '');
  if (
    Array.isArray(segments) &&
    segments.every((item) => typeof item === 'string') &&
    segments.join('') === stage.showText
  ) {
    stage.currentDialogSegments = [...segments];
  } else if (previous && stage.showText.startsWith(previous)) {
    stage.currentDialogSegments = [previous, stage.showText.slice(previous.length)];
  } else if (stage.showText) {
    stage.currentDialogSegments = [stage.showText];
  }

  stage.layers = Object.fromEntries(
    Object.entries(record(source.layers ?? {})).map(([key, item]) => [key, readIntent(item)]),
  );
  for (const [field, target] of [
    ['figName', 'center'],
    ['figNameLeft', 'left'],
    ['figNameRight', 'right'],
  ]) {
    if (source[field]) {
      stage.layers['figure:' + target] = {
        command: 'changeFigure',
        content: resource(source[field]),
        args: { target },
      };
    }
  }
  return stage;
}

const resumable = new Set(['say', 'wait', 'playVideo', 'intro']);

// Old saves stored an array of parser statements. Only rebuild a blocking performance.
// The committed stage already includes effects such as relative movement and concatenation.
function legacyPerformance(value: unknown): Intent | undefined {
  if (!Array.isArray(value)) {
    return undefined;
  }
  for (const entry of [...value].reverse()) {
    const script = record(record(entry).script);
    const command = commands.find((row) => row.scriptType === script.command)?.scriptString;
    if (!command || !resumable.has(command)) {
      continue;
    }
    const args: Record<string, unknown> = Object.create(null);
    if (Array.isArray(script.args)) {
      for (const item of script.args) {
        const arg = record(item);
        args[string(arg.key)] = arg.value;
      }
    }
    const content = command === 'playVideo' ? resource(script.content) : string(script.content);
    return readIntent({ command, content, args });
  }
}

function readCheckpoint(value: unknown): Checkpoint {
  const raw = record(value);
  const parsed: Checkpoint = {
    nowStageState: readStage(raw.nowStageState ?? raw.currentStageState),
    sceneData: readPosition(raw.sceneData ?? raw.saveScene),
  };
  if (raw.waiting !== undefined) {
    if (raw.waiting !== 'choose' && raw.waiting !== 'getUserInput') {
      invalid('waiting');
    }
    parsed.waiting = raw.waiting;
  }
  if (raw.resume) {
    const intent = readIntent(raw.resume);
    if (!resumable.has(intent.command)) {
      invalid('resume');
    }
    parsed.resume = intent;
  } else if (!parsed.waiting) {
    const stage = record(raw.nowStageState ?? raw.currentStageState);
    const resume = legacyPerformance(stage.PerformList);
    if (resume) {
      parsed.resume = resume;
    }
  }
  return parsed;
}

export function rejectTemporaryUrls(value: unknown) {
  if (typeof value === 'string' && value.startsWith('blob:')) {
    invalid('temporary URL');
  }
  if (value && typeof value === 'object') {
    for (const child of Object.values(value)) {
      rejectTemporaryUrls(child);
    }
  }
}

export function decodeSave(value: unknown): SaveData {
  const raw = record(value);
  if (raw.version !== undefined && raw.version !== 1) {
    invalid('version');
  }
  const backlog = raw.backlog ?? [];
  if (!Array.isArray(backlog)) {
    invalid('backlog');
  }
  return {
    ...readCheckpoint(raw),
    version: 1,
    index: Number(raw.index ?? -1),
    saveTime: string(raw.saveTime ?? ''),
    previewImage: string(raw.previewImage ?? ''),
    backlog: backlog.map(readCheckpoint),
  };
}
