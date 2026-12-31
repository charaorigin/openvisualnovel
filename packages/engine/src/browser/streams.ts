import type { BootTask } from '../boot/controller.js';

export async function readLimited(
  stream: ReadableStream<Uint8Array>,
  limit: number,
  task: BootTask,
  report?: (total: number) => void,
) {
  const reader = stream.getReader();
  const cancel = () => {
    void reader.cancel().catch(() => {});
  };
  const unsubscribe = task.onCancel(cancel);
  const chunks: Uint8Array[] = [];
  let total = 0;
  let lastReport = -Infinity;
  try {
    while (true) {
      task.assertCurrent();
      const chunk = await reader.read();
      task.assertCurrent();
      if (chunk.done) {
        break;
      }
      total += chunk.value.byteLength;
      if (total > limit) {
        throw Error('Stream exceeds byte limit ' + limit);
      }
      chunks.push(chunk.value);
      const now = performance.now();
      if (now - lastReport >= 50) {
        report?.(total);
        lastReport = now;
      }
    }
    return new Blob(chunks);
  } catch (error) {
    cancel();
    throw error;
  } finally {
    unsubscribe();
    reader.releaseLock();
  }
}

export async function fetchBlob(
  url: URL,
  limit: number,
  task: BootTask,
  timeout: number,
  progress?: (total: number) => void,
) {
  task.assertCurrent();
  const controller = new AbortController();
  const abort = () => controller.abort();
  const off = task.onCancel(abort);
  const timer = setTimeout(abort, timeout);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      credentials: 'omit',
      cache: 'no-store',
    });
    if (!response.ok || !response.body) {
      controller.abort();
      throw Error('Cannot fetch ' + url.pathname + ' (HTTP ' + response.status + ')');
    }
    const blob = await readLimited(response.body, limit, task, progress);
    return { blob, url: response.url };
  } finally {
    clearTimeout(timer);
    off();
  }
}
