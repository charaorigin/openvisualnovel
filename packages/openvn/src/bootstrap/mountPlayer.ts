import type { Engine } from '@charaorigin/openvn-engine';

type Mount = () => () => void;

export function mountPlayer(engine: Engine, mountView: Mount, bindHost: Mount) {
  let unmount: (() => void) | undefined;
  let unbind: (() => void) | undefined;
  let closing: Promise<void> | undefined;

  async function close() {
    try {
      try {
        unbind?.();
      } finally {
        engine.bootState.cancel();
        unmount?.();
      }
    } finally {
      await engine.dispose();
    }
  }
  function dispose() {
    if (!closing) {
      closing = close();
    }
    return closing;
  }

  try {
    unmount = mountView();
    unbind = bindHost();
    const bootTask = engine.boot();
    // Loading renders the controller's error and retry state, including later attempts.
    void bootTask.catch((error) => console.error('OpenVN startup failed', error));
    return { bootTask, dispose };
  } catch (error) {
    void dispose();
    throw error;
  }
}
