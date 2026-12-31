import type { Engine, Intent } from '@charaorigin/openvn-engine';
import { bindPreview } from './preview';

interface Steam {
  initialize(appId: string): Promise<boolean> | boolean;
  unlockAchievement(id: string): Promise<boolean> | boolean;
}

export function captureSteam() {
  const host = window as Window & { electronFuncs?: { steam?: Steam } };
  const steam = host.electronFuncs?.steam;
  if (steam && Object.getOwnPropertyDescriptor(host, 'electronFuncs')?.configurable) {
    Object.defineProperty(host, 'electronFuncs', {
      value: undefined,
      configurable: false,
      writable: false,
    });
  }
  return {
    async initialize(id: string) {
      if (id) {
        await steam?.initialize(id);
      }
    },
    onIntent({ command, args }: Intent) {
      if (command === 'callSteam' && args.achievementId) {
        void Promise.resolve(steam?.unlockAchievement(String(args.achievementId))).catch(
          console.warn,
        );
      }
    },
  };
}

export function bindHost(root: HTMLElement, engine: Engine, unlock: () => void) {
  const events = new AbortController();
  const { signal } = events;
  let stopPreview: (() => void) | undefined;
  const unsubscribe = engine.bootState.subscribe(() => {
    if (engine.bootState.getSnapshot().phase !== 'ready') {
      return;
    }
    const { Game_key } = engine.getPlayerData().globalGameVar;
    if (import.meta.env.DEV && engine.previewScene && !stopPreview) {
      stopPreview = bindPreview(engine, String(Game_key ?? ''));
    }
    root.addEventListener('click', unlock, { capture: true, once: true, signal });
  });
  root.addEventListener(
    'keydown',
    (event) => {
      if (
        event.key !== 'F11' ||
        event.repeat ||
        engine.bootState.getSnapshot().phase !== 'ready'
      ) {
        return;
      }
      event.preventDefault();
      const action = document.fullscreenElement
        ? document.exitFullscreen()
        : root.requestFullscreen();
      void action.catch(console.warn);
    },
    { signal },
  );
  root.addEventListener(
    'click',
    (event) => {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        target.classList.contains('ovn-scene') &&
        target.getAttribute('aria-hidden') !== 'true'
      ) {
        engine.advance();
      }
    },
    { signal },
  );
  return () => {
    events.abort();
    unsubscribe();
    stopPreview?.();
  };
}
