import type { Clock } from '../session/lifecycle.js';

// Only resolve platform timers when playback starts. Keep the root lib free of DOM or Node types.
interface TimerHost {
  setTimeout(callback: () => void, delay: number): unknown;
  clearTimeout(id: unknown): void;
  setInterval(callback: () => void, interval: number): unknown;
  clearInterval(id: unknown): void;
}

export const platformClock: Clock = {
  after(callback, delay) {
    const host = globalThis as unknown as TimerHost;
    const id = host.setTimeout(callback, delay);
    return () => host.clearTimeout(id);
  },
  every(callback, interval) {
    const host = globalThis as unknown as TimerHost;
    const id = host.setInterval(callback, interval);
    return () => host.clearInterval(id);
  },
};
