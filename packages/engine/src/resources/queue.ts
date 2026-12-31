import type { BootTask } from '../boot/controller.js';

export async function runQueue<T>(
  items: readonly T[],
  concurrency: number,
  task: BootTask,
  process: (item: T) => Promise<void>,
) {
  let index = 0;
  let stopped = false;
  async function worker() {
    while (!stopped && index < items.length) {
      task.assertCurrent();
      const item = items[index++];
      try {
        await process(item);
      } catch (error) {
        stopped = true;
        throw error;
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
}

// Keep network reads parallel while limiting peak memory to a single active decoder.
export function serialDecoder() {
  let tail = Promise.resolve();
  return function schedule<T>(decode: () => Promise<T>) {
    const result = tail.then(decode);
    tail = result.then(
      () => {},
      () => {},
    );
    return result;
  };
}
