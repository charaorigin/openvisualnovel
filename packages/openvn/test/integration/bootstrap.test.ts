import { describe, expect, it, vi } from 'vitest';
import { createEngine } from '@charaorigin/openvn-engine';
import { mountPlayer } from '../../src/bootstrap/mountPlayer';
import { resolveGame } from '../../src/config/resolveGame';

const game = {
  gameId: 'demo',
  ui: 'react',
  stage: 'pixi',
  manifestUrl: './content/manifest.json',
} as const;

describe('React template startup', () => {
  it('commits loading before the only boot and disposes the session once', async () => {
    const calls: string[] = [];
    const engine = createEngine({
      source: {
        async readText() {
          calls.push('read');
          return ':开始;';
        },
      },
    });
    const boot = vi.spyOn(engine, 'boot');
    const dispose = vi.spyOn(engine, 'dispose');
    const player = mountPlayer(
      engine,
      () => {
        calls.push(engine.bootState.getSnapshot().phase);
        return () => calls.push('unmount');
      },
      () => {
        calls.push('bind');
        return () => calls.push('disconnect');
      },
    );
    await player.bootTask;
    expect(engine.getSnapshot().phase).toBe('title');
    expect(boot).toHaveBeenCalledTimes(1);
    const closing = player.dispose();
    expect(player.dispose()).toBe(closing);
    await closing;
    expect(dispose).toHaveBeenCalledTimes(1);
    expect(calls).toEqual(['idle', 'bind', 'read', 'disconnect', 'unmount']);
  });

  it('cancels the pending load and detaches listeners before they can publish a title', async () => {
    const engine = createEngine({ source: { readText: () => new Promise<string>(() => {}) } });
    const publish = vi.fn();
    const player = mountPlayer(
      engine,
      () => engine.subscribe(publish),
      () => () => {},
    );
    await player.dispose();
    await player.bootTask;
    expect(publish).not.toHaveBeenCalled();
    expect(engine.bootState.getSnapshot().phase).toBe('cancelled');
  });

  it('limits relative paths to Web and restricts insecure URLs to loopback', () => {
    expect(resolveGame(game, 'https://site.test/demo/').manifestUrl).toBe(
      'https://site.test/demo/content/manifest.json',
    );
    expect(() => resolveGame({ ...game, single: true }, 'file:///game.html')).toThrow();
    expect(() => resolveGame(game, 'http://site.test/')).toThrow();
    expect(() => resolveGame({ ...game, gameId: '' }, 'https://site.test')).toThrow();
    expect(resolveGame(game, 'http://localhost:4000/').gameId).toBe('demo');
  });

  it('applies only the latest editor jump and rejects jumps before readiness', async () => {
    let finish!: (value: string) => void;
    const engine = createEngine({
      editor: true,
      source: {
        async readText(id) {
          if (id === 'scene/slow.txt') {
            return new Promise<string>((resolve) => {
              finish = resolve;
            });
          }
          return ':开始;\n:目标;';
        },
      },
    });
    const target = { sceneName: 'start.txt', sentenceId: 1 };
    await expect(engine.previewScene!(target)).rejects.toThrow('not ready');
    await engine.boot();
    const old = engine.previewScene!({ sceneName: 'slow.txt', sentenceId: 0 });
    await engine.previewScene!(target);
    finish(':过期;');
    await old;
    expect(engine.getSnapshot().dialog).toEqual(['目标']);
    await engine.dispose();
  });
});
