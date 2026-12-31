import { StrictMode, act } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { it, expect, vi } from 'vitest';
import {
  GameProvider,
  StageView,
  createScreenRegistry,
  useGameSnapshot,
  useBootState,
} from '@charaorigin/openvn-react';
import { mockSession } from '../fixtures/host/mock.js';
import { render } from './render.js';

it('does not own boot or disposal and cleans both subscriptions under StrictMode', async () => {
  const engine = mockSession();
  const boot = vi.spyOn(engine, 'boot');
  const dispose = vi.spyOn(engine, 'dispose');
  const release = vi.fn();
  const stage = { mount: vi.fn(() => release) };
  const gameRender = vi.fn();

  function Scene() {
    const snapshot = useGameSnapshot();
    gameRender();
    return <div>{snapshot.phase}</div>;
  }

  function Progress() {
    return <div>{useBootState().phase}</div>;
  }

  const view = await render(
    <StrictMode>
      <GameProvider engine={engine} registry={createScreenRegistry()}>
        <StageView stage={stage} />
        <Scene />
        <Progress />
      </GameProvider>
    </StrictMode>,
  );

  expect(engine.size()).toBe(1);
  expect(engine.bootState.size()).toBe(1);
  expect(stage.mount).toHaveBeenCalledTimes(2);
  const renders = gameRender.mock.calls.length;
  await act(async () => engine.boot());
  expect(gameRender).toHaveBeenCalledTimes(renders);
  view.unmount();
  expect(engine.size()).toBe(0);
  expect(engine.bootState.size()).toBe(0);
  expect(boot).toHaveBeenCalledTimes(1);
  expect(dispose).not.toHaveBeenCalled();
  expect(release).toHaveBeenCalledTimes(2);
});

it('identifies a missing provider', () => {
  function Missing() {
    useGameSnapshot();
    return null;
  }
  expect(() => renderToStaticMarkup(<Missing />)).toThrow('GameProvider');
});
