import { createStore, type Store } from '../session/snapshot.js';
import type { Cancel } from '../session/lifecycle.js';

export type Phase =
  | 'idle'
  | 'manifest'
  | 'cache'
  | 'download'
  | 'verify'
  | 'unpack'
  | 'mount'
  | 'initialize'
  | 'ready'
  | 'error'
  | 'cancelled';

export type Progress = Readonly<{
  phase: Phase;
  completed: number;
  total?: number;
  unit?: 'bytes' | 'files' | 'packs';
  packId?: string;
}>;

export type BootState = Progress &
  Readonly<{
    taskId?: number;
    error?: Readonly<{ at: Phase; message: string; retryable: boolean }>;
  }>;

export interface BootTask {
  readonly id: number;
  readonly cancelled: boolean;
  onCancel(callback: Cancel): Cancel;
  report(progress: Progress): void;
  assertCurrent(): void;
}

export class BootError extends Error {
  constructor(
    readonly phase: Phase,
    message: string,
    readonly packId?: string,
    readonly retryable = true,
  ) {
    super(message);
  }
}

export interface BootController extends Store<BootState> {
  retry(): Promise<void>;
  cancel(): void;
}

export function createBootController(
  initialize: (task: BootTask) => Promise<void>,
  title: () => void,
  initialPhase: Phase = 'initialize',
) {
  const state = createStore<BootState>({ phase: 'idle', completed: 0 });
  let abort: Cancel | undefined;
  let pending: Promise<void> | undefined;
  let closed = false;
  let taskId = 0;

  function cancel() {
    if (!abort) {
      return;
    }
    const stop = abort;
    abort = undefined;
    pending = undefined;
    stop();
    state.publish({ phase: 'cancelled', completed: 0, taskId });
  }

  function run() {
    const callbacks = new Set<Cancel>();
    let cancelled = false;
    const id = ++taskId;
    const task: BootTask = {
      id,
      assertCurrent() {
        if (closed || cancelled || id !== taskId) {
          throw Error('Boot cancelled');
        }
      },
      report(progress) {
        if (!closed && !cancelled && id === taskId && abort) {
          state.publish({ ...progress, taskId: id });
        }
      },
      get cancelled() {
        return cancelled;
      },
      onCancel(callback) {
        if (cancelled) {
          callback();
        } else {
          callbacks.add(callback);
        }
        return () => callbacks.delete(callback);
      },
    };
    function releaseResources() {
      cancelled = true;
      for (const callback of callbacks) {
        try {
          callback();
        } catch {
          // A faulty driver must not prevent the remaining streams from closing.
        }
      }
      callbacks.clear();
    }

    const cancellation = new Promise<void>((resolve) => {
      abort = () => {
        releaseResources();
        resolve();
      };
    });
    const work = Promise.resolve().then(async () => {
      if (task.cancelled) {
        return;
      }
      try {
        await initialize(task);
      } catch (error) {
        if (task.cancelled) {
          return;
        }
        abort = undefined;
        const previous = state.store.getSnapshot();
        const failure =
          error instanceof BootError
            ? error
            : new BootError(previous.phase, String(error), previous.packId);
        releaseResources();
        state.publish({
          phase: 'error',
          taskId: id,
          packId: failure.packId,
          completed: 0,
          error: Object.freeze({
            at: failure.phase,
            message: failure.message,
            retryable: failure.retryable,
          }),
        });
        throw error;
      }
      if (task.cancelled) {
        return;
      }
      abort = undefined;
      callbacks.clear();
      title();
      state.publish({ phase: 'ready', completed: 1, taskId: id });
    });
    const result = Promise.race([work, cancellation]);
    pending = result;
    state.publish({ phase: initialPhase, completed: 0, taskId: id });
    return result;
  }

  const bootState: BootController = {
    ...state.store,
    cancel,
    retry() {
      const { phase, error } = state.store.getSnapshot();
      if (!closed && (phase === 'cancelled' || error?.retryable)) {
        return run();
      }
      return pending ?? Promise.resolve();
    },
  };
  return {
    bootState,
    boot() {
      if (!closed && state.store.getSnapshot().phase === 'idle') {
        return run();
      }
      return pending ?? Promise.resolve();
    },
    close() {
      closed = true;
      state.close();
      cancel();
    },
  };
}
