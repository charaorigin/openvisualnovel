import type { Choice, InputRequest } from '../runtime/choices.js';
import type { Stage } from '../runtime/commands.js';

export interface Store<T> {
  getSnapshot(): T;
  subscribe(listener: () => void): () => void;
}

export type GameView = Readonly<{
  phase: 'idle' | 'title' | 'playing' | 'ended';
  language?: string;
  sceneId: string | null;
  sentenceId?: number;
  backlogLength?: number;
  dialog: readonly string[];
  isRead?: boolean;
  textDelay?: number;
  choice: Choice | null;
  input?: InputRequest | null;
  stage?: Readonly<Stage>;
  busy?: boolean;
  error?: string | null;
  auto?: boolean;
  performing?: boolean;
  fast: boolean;
}>;

export function createStore<T extends object>(initial: T) {
  const listeners = new Set<() => void>();
  let current = Object.freeze(initial);
  let closed = false;

  const store: Store<T> = {
    getSnapshot: () => current,
    subscribe(listener) {
      if (!closed) {
        listeners.add(listener);
      }
      return () => listeners.delete(listener);
    },
  };

  return {
    store,
    publish(next: T) {
      if (closed) {
        return;
      }
      current = Object.freeze(next);
      for (const listener of [...listeners]) {
        if (listeners.has(listener)) {
          listener();
        }
      }
    },
    close() {
      closed = true;
      listeners.clear();
    },
  };
}
