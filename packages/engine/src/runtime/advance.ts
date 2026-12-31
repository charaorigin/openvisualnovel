import { createLoader } from '../boot/loader.js';
import type { Catalog, ResourceProvider } from '../resources/catalog.js';
import { Saves, type SaveOptions, type SaveActions } from '../storage/saves.js';
import { restoredRequest, restoreIntents } from '../storage/restore.js';
import { assignVariable, callArguments, recordProgress, resolveIntent } from './execute.js';
import type { Checkpoint } from '../storage/codec.js';
import { capture } from '../storage/capture.js';
import { SceneTransfer } from './transfer.js';
import { platformClock } from '../ports/clock.js';
import type { PresentationOptions } from '../ports/stage.js';
import { applyStage, emptyStage } from '../stage/state.js';
import { present } from '../stage/commit.js';
import { Performs } from '../stage/performs.js';
import { updateDialog } from '../stage/dialog.js';
import { Playback } from './playback.js';
import {
  createBootController,
  type BootController,
  type BootTask,
} from '../boot/controller.js';
import { Lifecycle, type Clock } from '../session/lifecycle.js';
import { createStore, type GameView, type Store } from '../session/snapshot.js';
import { copy, freeze } from '../session/immutable.js';
import { SceneManager, type GameVariables } from './scene.js';
import { findLabel, jump, type StorySource } from './scenes.js';
import { parser, type Intent, type Scene, type Sentence } from './commands.js';
import { choices, choiceView, inputView } from './choices.js';
import { evaluate } from './variables.js';
import {
  checkTranslation,
  languageFor,
  storyLanguages,
  translateDialog,
  type StoryLanguage,
} from './language.js';

export interface PreviewScene {
  sceneName: string;
  sentenceId: number;
  content?: string;
  variables?: GameVariables;
  keepStage?: boolean;
}

export interface StoryOptions extends PresentationOptions, SaveOptions {
  config?: string;
  languages?: readonly StoryLanguage[];
  language?: string;
  source: StorySource | ResourceProvider;
  prepareTitle?(resources: Catalog, task: BootTask): Promise<void>;
  entry?: string;
  clock?: Clock;
  preview?: boolean;
  editor?: boolean;
  globals?: GameVariables;
}

export interface Engine extends Store<GameView>, SaveActions {
  readonly languages: readonly StoryLanguage[];
  setLanguage(code: string): Promise<void>;
  readonly bootState: BootController;
  readonly resources: Catalog | null;
  boot(): Promise<void>;
  start(): Promise<void>;
  previewScene?(target: PreviewScene): Promise<void>;
  advance(): void;
  choose(requestId: string, optionId: string): boolean;
  submitInput(requestId: string, value: string): boolean;
  retryScene(): Promise<void>;
  setFast(enabled: boolean): void;
  setAuto(enabled: boolean): void;
  idle(): Promise<void>;
  dispose(): Promise<void>;
}
// Requests from other sessions must never be accepted, even at the same line.
let sequence = 0;
const forwardLimit = 1000;

export function createStory(options: StoryOptions): Engine {
  const life = new Lifecycle(options.clock ?? platformClock);
  const manager = new SceneManager<Sentence, Scene['assetsList'][number]>();
  const data = manager.sceneData;
  const reader = parser();
  const languages = storyLanguages(options.languages);
  let language =
    options.language === undefined ? languages[0] : languageFor(languages, options.language);
  let languageRevision = 0;
  const view = createStore<GameView>({
    phase: 'idle',
    language: language?.code,
    sceneId: null,
    dialog: Object.freeze([]),
    choice: null,
    input: null,
    fast: false,
    busy: false,
    error: null,
  });
  const current = view.store.getSnapshot;
  let stage = emptyStage();
  const scope = (): GameVariables => ({
    ...saves.player.globalGameVar,
    ...stage.GameVar,
    ...data.currentLocals,
  });
  const request = () => String(++sequence);
  let waiting: Intent | null = null;
  const playback = new Playback(life, tick, options.autoDelay ?? 900);
  const performs = new Performs(life, options, onPerformComplete);
  const intents: Intent[] = [];
  let active: Intent | undefined;
  let playerChanged = false;
  let dialogWasRead = false;
  let running = false;
  let started = false;
  let awaitingFirstDialog = true;
  const ready = () => !life.disposed && boot.bootState.getSnapshot().phase === 'ready';
  const loader = createLoader(options, reader);
  const prepare = (id: string) => loader.read(id, language?.sceneDir);
  const transfer = new SceneTransfer(life, prepare, (busy, error) => {
    view.publish({ ...current(), choice: null, input: null, busy, error });
  });
  const saves = new Saves(options, life, {
    ready,
    canSave: () => started && !transfer.busy && !current().error,
    capture: () => capture(manager, stage, waiting, performs.active ? active : undefined),
    prepare,
    language: () => language?.code,
    restore(checkpoint, scene) {
      // Validate everything that depends on the loaded scene before touching live state.
      const request = restoredRequest(checkpoint, scene, saves.player.globalGameVar);
      if (language) localize(checkpoint, scene, language.code);
      const restored = restoreIntents(checkpoint);
      transfer.invalidate();
      playback.stop();
      performs.cancel();
      intents.length = 0;
      intents.push(...restored);
      stage = checkpoint.nowStageState;
      dialogWasRead = stage.currentDialogSegments.length > 0;
      data.currentScene = scene;
      data.currentLocals = checkpoint.sceneData.currentLocals;
      data.currentSentenceId = checkpoint.sceneData.currentSentenceId;
      data.sceneStack = checkpoint.sceneData.sceneStack;
      waiting = request;
      awaitingFirstDialog = false;
      started = true;
      publish(false, true);
    },
  });

  const boot = createBootController(
    async (task) => {
      const scene = await loader.initialize(task, saves, language?.sceneDir);
      if (!task.cancelled) {
        data.currentScene = scene;
      }
    },
    () => view.publish({ ...current(), phase: 'title' }),
    'mount' in options.source ? 'manifest' : 'initialize',
  );
  life.onDispose(boot.close);
  life.onDispose(loader.dispose);

  function onPerformComplete(resume: boolean) {
    if (!interactive()) {
      return;
    }
    if (resume && !waiting) {
      run();
    } else if (current().performing) {
      view.publish({ ...current(), performing: false });
    }
  }

  function localize(checkpoint: Checkpoint, scene: Scene, code: string) {
    const { nowStageState: frame, sceneData: position } = checkpoint;
    const variables = {
      ...saves.player.globalGameVar,
      ...frame.GameVar,
      ...position.currentLocals,
    };
    translateDialog(frame, scene, position.currentSentenceId, variables, code);
    if (checkpoint.resume?.command === 'say') {
      const segments = frame.currentDialogSegments;
      checkpoint.resume = {
        ...checkpoint.resume,
        content: segments[segments.length - 1] ?? '',
      };
    }
  }

  function requests(intent: Intent | null) {
    const choice =
      intent?.command === 'choose'
        ? choiceView(request(), intent.content, intent.args, scope())
        : null;
    const input = intent?.command === 'getUserInput' ? inputView(request(), intent.args) : null;
    return { choice, input };
  }

  async function setLanguage(code: string) {
    const next = languageFor(languages, code);
    const revision = ++languageRevision;
    if (next === language) return;
    if (!ready() || transfer.busy || running || current().error)
      throw Error('Scene unavailable');

    const original = data.currentScene;
    const scene = await loader.read(original.sceneName, next.sceneDir);
    if (life.disposed || revision !== languageRevision) return;
    if (original !== data.currentScene || transfer.busy || current().error) {
      throw Error('Scene changed during language switch');
    }
    checkTranslation(original, scene);

    // Prepare a new frame before committing. Never execute commands or replay media here.
    const frame = capture(manager, stage, waiting, active);
    localize(frame, scene, code);
    const intent = waiting ? restoredRequest(frame, scene, saves.player.globalGameVar) : null;
    const fields = requests(intent);
    const snapshot = current();
    language = next;
    data.currentScene = scene;
    stage = frame.nowStageState;
    waiting = intent;
    if (active?.command === 'say') active = frame.resume;
    view.publish(
      freeze({
        ...snapshot,
        ...fields,
        language: code,
        stage: snapshot.stage && copy(stage),
        // The existing timer belongs to the old line. Show the translation in full.
        textDelay: snapshot.performing ? 0 : snapshot.textDelay,
        dialog: [...stage.currentDialogSegments],
      }),
    );
  }

  function publish(ended = false, restoring = false) {
    if (life.disposed) {
      return;
    }
    const { choice, input } = requests(waiting);
    if (ended) {
      playback.stop();
    }
    const batch = intents.splice(0);
    const committed = freeze(copy(stage));
    active = batch[batch.length - 1];
    present(options, performs, committed, batch, restoring);
    if (playerChanged && !life.disposed) {
      saves.persistPlayer();
      playerChanged = false;
    }
    if (awaitingFirstDialog && batch.some((item) => item.command === 'say')) {
      awaitingFirstDialog = false;
      saves.unlockScene(data.currentScene.sceneName);
      options.onUnlock?.(data.currentScene.sceneName);
    }
    view.publish(
      freeze({
        language: language?.code,
        phase: ended ? 'ended' : 'playing',
        sceneId: data.currentScene.sceneName,
        sentenceId: data.currentSentenceId,
        backlogLength: saves.backlogLength,
        stage: committed,
        dialog: [...stage.currentDialogSegments],
        isRead: dialogWasRead,
        textDelay: options.textDelay ?? 0,
        choice,
        input,
        fast: playback.fast,
        auto: playback.auto,
        performing: performs.active,
        busy: false,
        error: null,
      }),
    );
  }

  function switchScene(path: string, commit: () => void, remaining: number) {
    transfer.begin(path, (scene) => {
      commit();
      data.currentScene = scene;
      run(remaining);
    });
  }

  function change(path: string, remaining: number) {
    switchScene(
      path,
      () => {
        awaitingFirstDialog = true;
        data.currentSentenceId = 0;
      },
      remaining,
    );
  }

  function returnToParent(value: string | number | boolean, remaining: number) {
    const frame = data.sceneStack[data.sceneStack.length - 1];
    if (!frame) {
      publish(true);
      return;
    }
    switchScene(
      frame.sceneUrl,
      () => {
        manager.popFrame();
        awaitingFirstDialog = false;
        data.currentSentenceId = frame.continueLine + 1;
        if (frame.writeReturnTo) {
          stage.GameVar[frame.writeReturnTo] = value;
        }
      },
      remaining,
    );
  }

  function callScene(intent: Intent, remaining: number) {
    if (data.sceneStack.length >= 64) {
      throw Error('Scene stack limit 64');
    }
    const { locals, target } = callArguments(intent);
    switchScene(
      intent.content,
      () => {
        manager.pushFrame(locals, target);
        awaitingFirstDialog = true;
        data.currentSentenceId = 0;
      },
      remaining,
    );
  }

  function presentChoice(intent: Intent, variables: GameVariables, remaining: number) {
    const entries = choices(intent.content, variables);
    if (options.preview) {
      const defaultId = String(intent.args.defaultChoose);
      const selected = entries.find((entry) => entry.id === defaultId && !entry.disabled);
      if (selected) {
        if (selected.target.endsWith('.txt')) {
          change(selected.target, remaining);
          return 'stop';
        }
        data.currentSentenceId = jump(data.currentScene, selected.target);
        return 'continue';
      }
    }

    waiting = intent;
    publish();
    return 'stop';
  }

  function execute(intent: Intent, variables: GameVariables, remaining: number) {
    const { command, content, args } = intent;
    // Keep the caller's cursor until the destination is ready. A retry uses the same frame.
    switch (command) {
      case 'callScene':
        callScene(intent, remaining);
        return 'stop';
      case 'changeScene':
        change(content, remaining);
        return 'stop';
      case 'return':
        returnToParent(content === 'return' ? '' : evaluate(content, variables), remaining);
        return 'stop';
    }

    data.currentSentenceId++;
    switch (command) {
      case 'jumpLabel':
        data.currentSentenceId = jump(data.currentScene, content);
        return 'continue';
      case 'label':
      case '__commment':
        return 'continue';
      case 'end':
        publish(true);
        return 'stop';
      case 'setVar':
        assignVariable(intent, variables, {
          player: saves.player,
          locals: data.currentLocals,
          game: stage.GameVar,
        });
        if (args.global) {
          playerChanged = true;
        }
        break;
      case 'choose':
        return presentChoice(intent, variables, remaining);
      case 'getUserInput':
        if (options.preview) {
          stage.GameVar[content] = String(args.defaultValue ?? '');
          return 'continue';
        }
        waiting = intent;
        publish();
        return 'stop';
      case 'say':
      case 'showVars':
        updateDialog(
          stage,
          intent,
          variables,
          language && {
            scene: data.currentScene.sceneName,
            language: language.code,
            line: data.currentSentenceId - 1,
          },
        );
        if (command === 'say' && !args.notend) {
          saves.remember(capture(manager, stage, null));
        }
        intents.push(intent);
        break;
      default:
        applyStage(stage, intent);
        intents.push(intent);
    }

    if (args.next) {
      return 'continue';
    }
    publish();
    return 'stop';
  }

  function run(remaining = forwardLimit) {
    if (!ready() || running || transfer.busy || waiting) {
      return;
    }
    running = true;
    try {
      while (remaining > 0) {
        remaining--;
        const scene = data.currentScene;
        const line = data.currentSentenceId;
        const sentence = scene.sentenceList[line];
        if (!sentence) {
          returnToParent('', remaining);
          return;
        }

        const variables = scope();
        const intent = resolveIntent(sentence, variables);
        if (!intent) {
          data.currentSentenceId++;
          continue;
        }
        const newlyRead = recordProgress(saves.player, scene, line, intent);
        if (intent.command === 'say' || intent.command === 'showVars') {
          dialogWasRead = !newlyRead;
        }
        if (newlyRead) {
          playerChanged = true;
        }
        if (execute(intent, variables, remaining) === 'stop') {
          return;
        }
      }
      throw Error('Forward limit ' + forwardLimit);
    } catch (error) {
      intents.length = 0;
      performs.cancel(false);
      view.publish({
        ...current(),
        phase: 'playing',
        choice: null,
        input: null,
        busy: false,
        error: String(error),
      });
    } finally {
      running = false;
    }
  }

  function interactive() {
    return (
      ready() && current().phase === 'playing' && !running && !transfer.busy && !current().error
    );
  }

  function choose(id: string, optionId: string) {
    if (!interactive() || !waiting || current().choice?.requestId !== id) {
      return false;
    }
    const entry = choices(waiting.content, scope()).find(
      (e) => e.id === optionId && !e.disabled,
    );
    if (!entry) {
      return false;
    }
    if (entry.target.endsWith('.txt')) {
      waiting = null;
      performs.cancel(false);
      change(entry.target, forwardLimit);
      return true;
    }

    const label = findLabel(data.currentScene, entry.target);
    if (label < 0) {
      return false;
    }
    waiting = null;
    performs.cancel(false);
    data.currentSentenceId = label;
    run();
    return true;
  }

  function submitInput(id: string, value: string) {
    if (!interactive() || !waiting || current().input?.requestId !== id) {
      return false;
    }
    const { args, content } = waiting;
    if (args.rule) {
      try {
        if (!new RegExp(String(args.rule), String(args.ruleFlag ?? '')).test(value)) {
          return false;
        }
      } catch {
        return false;
      }
    }
    stage.GameVar[content] = value || String(args.defaultValue ?? ' ');
    waiting = null;
    performs.cancel(false);
    run();
    return true;
  }

  async function idle() {
    await transfer.idle();
    await saves.flush();
  }

  function tick() {
    if (!interactive() || waiting) {
      return;
    }
    if (performs.active) {
      if (playback.fast) {
        performs.settle();
      }
      return;
    }
    run();
  }

  function advance() {
    if (!interactive() || waiting) {
      return;
    }
    options.onUserAdvance?.();
    if (performs.active) {
      performs.settle();
      return;
    }
    run();
  }

  function playbackMode(mode: 'auto' | 'fast', enabled: boolean) {
    if (!interactive() || !playback.set(mode, enabled)) {
      return;
    }
    view.publish({ ...current(), fast: playback.fast, auto: playback.auto });
  }

  let previewRevision = 0;
  async function previewScene(target: PreviewScene) {
    if (!ready()) {
      throw Error('Engine not ready');
    }
    const revision = ++previewRevision;
    const { sceneName, sentenceId, content, variables, keepStage } = target;
    const scene =
      content === undefined
        ? await prepare(sceneName)
        : reader.parse(content, sceneName, sceneName);
    if (revision !== previewRevision || !ready()) {
      return;
    }
    if (
      !Number.isSafeInteger(sentenceId) ||
      sentenceId < 0 ||
      sentenceId >= scene.sentenceList.length
    ) {
      throw Error('Invalid preview position');
    }
    transfer.invalidate();
    playback.stop();
    performs.cancel();
    intents.length = 0;
    waiting = null;
    started = true;
    manager.resetScene();
    data.currentScene = scene;
    data.currentSentenceId = sentenceId;
    if (!keepStage) {
      stage = emptyStage();
    }
    Object.assign(stage.GameVar, variables);
    run();
    await idle();
  }

  return {
    ...view.store,
    languages,
    setLanguage,
    previewScene: options.editor ? previewScene : undefined,
    get resources() {
      return loader.catalog;
    },
    boot: boot.boot,
    bootState: boot.bootState,
    async start() {
      if (!ready()) {
        throw Error('Engine not ready');
      }
      if (!started) {
        started = true;
        run();
      }
      await idle();
    },
    advance,
    choose,
    submitInput,
    idle,
    ...saves.actions,
    retryScene: () => transfer.retry(),
    setFast: (enabled) => playbackMode('fast', enabled),
    setAuto: (enabled) => playbackMode('auto', enabled),
    dispose() {
      view.close();
      return life.close();
    },
  };
}
