import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { GameProvider, GameScreens, StageView, useGameSnapshot } from '@charaorigin/openvn-react';
import '@charaorigin/openvn-react/styles.css';
import './game/player.css';
import { createGameSession } from './bootstrap/createGameSession';
import { mountPlayer } from './bootstrap/mountPlayer';
import { resolveGame, type GameConfig } from './config/resolveGame';
import { createPresets } from './game/presets';

declare const __OPENVN_GAME__: GameConfig;

function Ending() {
  const view = useGameSnapshot();
  if (view.phase !== 'ended') {
    return null;
  }
  return (
    <div className="player-end">
      <h2>故事结束</h2>
      <button type="button" onClick={() => location.reload()}>
        返回标题
      </button>
    </div>
  );
}

export function mountReact(host: HTMLElement, input: GameConfig) {
  const game = resolveGame(input, document.baseURI);
  const screens = createPresets(game);
  const container = document.createElement('div');
  container.className = 'player-ui';
  host.replaceChildren(container);
  const { engine, options, stage, bind } = createGameSession(host, game, screens.prepare);
  // prepareTitle fills in the game name and enabled panels during boot.
  function Player() {
    const ready = useSyncExternalStore(
      engine.bootState.subscribe,
      () => engine.bootState.getSnapshot().phase === 'ready',
    );
    return (
      <GameProvider
        engine={engine}
        registry={screens.registry}
        options={ready ? options : undefined}
      >
        <StageView stage={stage} />
        <GameScreens />
        <Ending />
      </GameProvider>
    );
  }
  const player = mountPlayer(
    engine,
    () => {
      const root = createRoot(container);
      flushSync(() => {
        root.render(<Player />);
      });
      return () => {
        root.unmount();
        container.remove();
      };
    },
    bind,
  );

  const close = (event: PageTransitionEvent) => {
    if (!event.persisted) {
      void dispose();
    }
  };
  function dispose() {
    window.removeEventListener('pagehide', close);
    return player.dispose();
  }
  window.addEventListener('pagehide', close);
  const canCacheBuildAssets =
    import.meta.env.PROD &&
    !game.single &&
    !game.staticManifest &&
    location.protocol === 'https:' &&
    'serviceWorker' in navigator;
  if (canCacheBuildAssets) {
    void navigator.serviceWorker.register('./openvn-serviceworker.js').catch(console.warn);
  }
  return dispose;
}

const host = document.getElementById('root')!;
try {
  const dispose = mountReact(host, __OPENVN_GAME__);
  import.meta.hot?.dispose(() => void dispose());
} catch (error) {
  host.textContent = '无法启动游戏 · ' + String(error);
}
