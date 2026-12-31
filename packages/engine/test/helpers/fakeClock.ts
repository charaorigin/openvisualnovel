import type { Clock } from '@charaorigin/openvn-engine';

export function fakeClock() {
  const timers = new Set<() => void>();
  const schedule = (callback: () => void) => {
    timers.add(callback);
    return () => timers.delete(callback);
  };
  const clock: Clock = {
    every: schedule,
    after(callback) {
      const once = () => {
        timers.delete(once);
        callback();
      };
      return schedule(once);
    },
  };
  return {
    clock,
    timers,
    tick() {
      for (const callback of [...timers]) {
        callback();
      }
    },
  };
}
