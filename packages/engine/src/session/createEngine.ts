import { createBootController, type BootController, type BootTask } from '../boot/controller.js';
import { SceneManager, type GameVariables } from '../runtime/scene.js';
import { Lifecycle, type Clock } from './lifecycle.js';
import { createStore, type GameView, type Store } from './snapshot.js';

export interface HostedEngine extends Store<GameView> {
  readonly bootState: BootController;
  boot(): Promise<void>;
  start(): Promise<void>;
  dispose(): Promise<void>;
}

export interface StageData {
  GameVar: GameVariables;
  showText: string;
  currentDialogSegments?: string[];
}

// The runtime owns mutable calculation data. Frontends only receive Engine.
export interface SessionContext<Stage extends StageData, Sentence = unknown, Asset = unknown>
  extends Pick<
    Lifecycle,
    'disposed' | 'onDispose' | 'enqueueWrite' | 'createEvent' | 'after' | 'every'
  > {
  readonly sceneManager: SceneManager<Sentence, Asset>;
  readonly calculation: Stage;
  readonly committed: Stage;
  fast: boolean;
  replaceStage(stage: Stage): void;
  commitStage(sceneId?: string): void;
  setPhase(phase: 'title' | 'playing' | 'ended'): void;
}

export interface EngineOptions<Stage extends StageData, Sentence = unknown, Asset = unknown> {
  clock: Clock;
  initialStage: Stage;
  cloneStage(stage: Stage): Stage;
  createRuntime(session: SessionContext<Stage, Sentence, Asset>): {
    initialize(task: BootTask): Promise<void>;
    start(): Promise<void>;
  };
}

export function createHostedEngine<Stage extends StageData, Sentence = unknown, Asset = unknown>(
  options: EngineOptions<Stage, Sentence, Asset>,
): HostedEngine {
  const lifecycle = new Lifecycle(options.clock);
  const sceneManager = new SceneManager<Sentence, Asset>();
  const { cloneStage } = options;
  let calculation = cloneStage(options.initialStage);
  let committed = cloneStage(calculation);
  let committedScene: string | null = null;
  let fast = false;
  const view = createStore<GameView>({
    phase: 'idle',
    sceneId: null,
    dialog: Object.freeze([]),
    choice: null,
    fast,
  });

  function publish(phase: GameView['phase']) {
    if (lifecycle.disposed || phase === 'idle') {
      return;
    }
    const previous = view.store.getSnapshot();
    const playing = phase === 'playing';
    const sceneId = playing ? committedScene : null;
    const segments = committed.currentDialogSegments;
    let dialog: string[] = [];
    if (playing && segments?.length) {
      dialog = [...segments];
    } else if (playing && committed.showText) {
      dialog = [committed.showText];
    }
    if (
      previous.phase === phase &&
      previous.sceneId === sceneId &&
      previous.fast === fast &&
      previous.dialog.length === dialog.length &&
      dialog.every((text, i) => previous.dialog[i] === text)
    ) {
      return;
    }
    view.publish({ phase, sceneId, dialog: Object.freeze([...dialog]), choice: null, fast });
  }

  const runtime = options.createRuntime({
    sceneManager,
    get calculation() {
      return calculation;
    },
    get committed() {
      return committed;
    },
    get disposed() {
      return lifecycle.disposed;
    },
    get fast() {
      return fast;
    },
    set fast(value) {
      if (lifecycle.disposed || value === fast) {
        return;
      }
      fast = value;
      publish(view.store.getSnapshot().phase);
    },
    replaceStage(stage) {
      if (!lifecycle.disposed) {
        calculation = cloneStage(stage);
      }
    },
    commitStage(sceneId = sceneManager.sceneData.currentScene.sceneName) {
      if (lifecycle.disposed) {
        return;
      }
      committed = cloneStage(calculation);
      committedScene = sceneId || null;
      publish(view.store.getSnapshot().phase);
    },
    setPhase(phase) {
      if (view.store.getSnapshot().phase !== 'idle') {
        publish(phase);
      }
    },
    after: lifecycle.after,
    every: lifecycle.every,
    createEvent: lifecycle.createEvent.bind(lifecycle),
    enqueueWrite: lifecycle.enqueueWrite,
    onDispose: lifecycle.onDispose,
  });

  const boot = createBootController(
    (task) => runtime.initialize(task),
    () => publish('title'),
  );
  let starting: Promise<void> | undefined;
  lifecycle.onDispose(boot.close);

  return {
    ...view.store,
    bootState: boot.bootState,
    boot: boot.boot,
    start() {
      if (lifecycle.disposed || boot.bootState.getSnapshot().phase !== 'ready') {
        return Promise.reject(new Error('Engine not ready'));
      }
      if (starting) {
        return starting;
      }
      if (view.store.getSnapshot().phase !== 'title') {
        return Promise.resolve();
      }
      starting = Promise.resolve()
        .then(async () => {
          if (lifecycle.disposed) {
            return;
          }
          await runtime.start();
          if (view.store.getSnapshot().phase === 'title') {
            publish('playing');
          }
        })
        .finally(() => {
          starting = undefined;
        });
      return starting;
    },
    dispose() {
      view.close();
      return lifecycle.close();
    },
  };
}
