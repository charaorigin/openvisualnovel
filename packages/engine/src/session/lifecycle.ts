export type Cancel = () => void;

export interface Clock {
  after(callback: () => void, delayMs: number): Cancel;
  every(callback: () => void, intervalMs: number): Cancel;
}

export interface SessionEvent<T> {
  on(callback: (message?: T) => void, id?: string): void;
  off(callback: (message?: T) => void, id?: string): void;
  emit(message?: T, id?: string): void;
}

export class Lifecycle {
  private readonly cleanup = new Set<Cancel>();
  private writes = Promise.resolve();
  private closing?: Promise<void>;
  private closed = false;

  constructor(private readonly clock: Clock) {}

  get disposed() {
    return this.closed;
  }

  onDispose = (cleanup: Cancel): Cancel => {
    if (this.closed) {
      cleanup();
    } else {
      this.cleanup.add(cleanup);
    }
    return () => this.cleanup.delete(cleanup);
  };

  private schedule(mode: keyof Clock, callback: () => void, ms: number): Cancel {
    if (this.closed) {
      return () => {};
    }
    const stop = this.clock[mode](() => {
      if (this.closed || !this.cleanup.has(cancel)) {
        return;
      }
      if (mode === 'after') {
        this.cleanup.delete(cancel);
      }
      callback();
    }, ms);
    const cancel = () => {
      if (this.cleanup.delete(cancel)) {
        stop();
      }
    };
    this.cleanup.add(cancel);
    return cancel;
  }

  after = (callback: () => void, ms: number) => this.schedule('after', callback, ms);
  every = (callback: () => void, ms: number) => this.schedule('every', callback, ms);

  createEvent<T = unknown>(): SessionEvent<T> {
    const channels = new Map<string, Set<(message?: T) => void>>();
    this.onDispose(() => channels.clear());
    return {
      on: (callback, id = '') => {
        if (this.closed) {
          return;
        }
        let listeners = channels.get(id);
        if (!listeners) {
          listeners = new Set();
          channels.set(id, listeners);
        }
        listeners.add(callback);
      },
      off(callback, id = '') {
        const listeners = channels.get(id);
        listeners?.delete(callback);
        if (!listeners?.size) {
          channels.delete(id);
        }
      },
      emit: (message, id = '') => {
        const listeners = channels.get(id);
        if (!listeners) {
          return;
        }
        for (const listener of [...listeners]) {
          if (!this.closed && listeners.has(listener)) {
            listener(message);
          }
        }
      },
    };
  }

  // Preserve the caller's rejection without poisoning the next write or disposal.
  enqueueWrite = <T>(write: () => Promise<T>): Promise<T> => {
    if (this.closed) {
      return Promise.reject(new Error('Engine disposed'));
    }
    const result = this.writes.then(write);
    this.writes = result.then(
      () => {},
      () => {},
    );
    return result;
  };

  close() {
    if (this.closing) {
      return this.closing;
    }
    this.closed = true;
    const errors: unknown[] = [];
    this.closing = this.writes.then(() => {
      if (errors.length) {
        throw errors[0];
      }
    });
    for (const cleanup of this.cleanup) {
      try {
        cleanup();
      } catch (error) {
        errors.push(error);
      }
    }
    this.cleanup.clear();
    return this.closing;
  }
}
