import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createEngine,
  type BootTask,
  type HostedEngine,
  type SessionContext,
  type StageData,
} from '@charaorigin/openvn-engine';
import { deferred } from '../helpers/deferred';

const sessions: HostedEngine[] = [];
const initialStage: StageData = {
  GameVar: { flags: [false] },
  showText: '',
  currentDialogSegments: [],
};

function createTestGame(initialize = async (_task: BootTask) => {}, start = async () => {}) {
  let context!: SessionContext<StageData>;
  const engine = createEngine({
    initialStage,
    cloneStage: (stage) => structuredClone(stage),
    clock: {
      after(callback, ms) {
        const handle = setTimeout(callback, ms);
        return () => clearTimeout(handle);
      },
      every(callback, ms) {
        const handle = setInterval(callback, ms);
        return () => clearInterval(handle);
      },
    },
    createRuntime(session) {
      context = session;
      return { initialize, start };
    },
  });
  sessions.push(engine);
  return { engine, context };
}

afterEach(async () => {
  vi.useRealTimers();
  await Promise.all(sessions.splice(0).map((engine) => engine.dispose()));
});

describe('session lifecycle without a DOM', () => {
  it('boots on demand, publishes title before ready and only starts once', async () => {
    expect(typeof document).toBe('undefined');
    const initialize = vi.fn(async () => {});
    const start = vi.fn(async () => {});
    const { engine } = createTestGame(initialize, start);
    const { boot, getSnapshot, subscribe, bootState } = engine;
    const order: string[] = [];
    subscribe(() => order.push(getSnapshot().phase));
    bootState.subscribe(() => order.push(bootState.getSnapshot().phase));
    expect(initialize).not.toHaveBeenCalled();
    expect(getSnapshot().phase).toBe('idle');
    await expect(engine.start()).rejects.toThrow('not ready');
    const ready = boot();
    expect(boot()).toBe(ready);
    await ready;
    expect(order).toEqual(['initialize', 'title', 'ready']);
    const first = engine.start();
    expect(engine.start()).toBe(first);
    await first;
    await engine.start();
    await boot();
    expect(initialize).toHaveBeenCalledTimes(1);
    expect(start).toHaveBeenCalledTimes(1);
    expect(order.at(-1)).toBe('playing');
  });

  it('isolates scene frames, variables, timers, events and fast mode across live games', async () => {
    vi.useFakeTimers();
    const a = createTestGame();
    const b = createTestGame();
    await Promise.all([a.engine.boot(), b.engine.boot()]);
    await Promise.all([a.engine.start(), b.engine.start()]);
    const before = b.engine.getSnapshot();
    const eventA = a.context.createEvent<string>();
    const eventB = b.context.createEvent<string>();
    const heardA = vi.fn();
    const heardB = vi.fn();
    eventA.on(heardA, 'next');
    eventB.on(heardB, 'next');
    a.context.sceneManager.sceneData.currentScene.sceneName = 'a.txt';
    a.context.sceneManager.sceneData.currentLocals.score = 42;
    a.context.sceneManager.pushFrame({ inside: true });
    a.context.sceneManager.settledScenes.add('a.txt');
    (a.context.calculation.GameVar.flags as boolean[])[0] = true;
    a.context.fast = true;
    a.context.commitStage();
    expect(a.engine.getSnapshot()).toMatchObject({ sceneId: 'a.txt', fast: true });
    expect(b.context.sceneManager.sceneData).toMatchObject({ currentLocals: {}, sceneStack: [] });
    expect(b.context.sceneManager.settledScenes.size).toBe(0);
    expect(b.context.calculation.GameVar.flags).toEqual([false]);
    expect(b.engine.getSnapshot()).toBe(before);

    a.context.every(() => eventA.emit('a', 'next'), 10);
    b.context.after(() => eventB.emit('b', 'next'), 20);
    vi.advanceTimersByTime(10);
    expect(heardA).toHaveBeenCalledWith('a');
    expect(heardB).not.toHaveBeenCalled();
    await a.engine.dispose();
    eventA.emit('late', 'next');
    vi.advanceTimersByTime(20);
    expect(heardA).toHaveBeenCalledTimes(1);
    expect(heardB).toHaveBeenCalledWith('b');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('keeps committed scene IDs separate from translated names and uncommitted scene changes', async () => {
    const { engine, context } = createTestGame();
    await engine.boot();
    await engine.start();
    context.sceneManager.sceneData.currentScene.sceneName = '简体中文';
    context.commitStage('chapter/demo_zh_cn.txt');
    context.sceneManager.sceneData.currentScene.sceneName = '下一幕';
    context.fast = true;
    expect(engine.getSnapshot().sceneId).toBe('chapter/demo_zh_cn.txt');
  });

  it('exposes immutable stable snapshots only after commits and releases subscribers', async () => {
    const { engine, context } = createTestGame();
    await engine.boot();
    await engine.start();
    const before = engine.getSnapshot();
    const listener = vi.fn();
    const unsubscribe = engine.subscribe(listener);
    context.calculation.currentDialogSegments!.push('第一句');
    expect(engine.getSnapshot()).toBe(before);
    context.commitStage();
    const first = engine.getSnapshot();
    context.commitStage();
    expect(engine.getSnapshot()).toBe(first);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(Object.isFrozen(first.dialog)).toBe(true);
    unsubscribe();
    context.calculation.currentDialogSegments!.push('第二句');
    context.commitStage();
    expect(first.dialog).toEqual(['第一句']);
    expect(listener).toHaveBeenCalledTimes(1);
    const last = engine.getSnapshot();
    engine.subscribe(listener);
    await engine.dispose();
    context.fast = true;
    context.replaceStage(initialStage);
    context.commitStage();
    expect(engine.getSnapshot()).toBe(last);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('cancels only its own initialization and ignores late completion after retry', async () => {
    const old = deferred();
    const abort = vi.fn();
    const initialize = vi.fn(async (task: BootTask) => {
      task.onCancel(abort);
      await old.promise;
    });
    const { engine } = createTestGame(initialize);
    const other = createTestGame();
    const view = vi.fn();
    engine.subscribe(view);
    const pending = engine.boot();
    await other.engine.boot();
    engine.bootState.cancel();
    await pending;
    expect(abort).toHaveBeenCalledTimes(1);
    expect(engine.bootState.getSnapshot().phase).toBe('cancelled');
    expect(other.engine.bootState.getSnapshot().phase).toBe('ready');
    initialize.mockResolvedValueOnce(undefined);
    await engine.bootState.retry();
    old.resolve();
    await Promise.resolve();
    expect(view).toHaveBeenCalledTimes(1);
    expect(engine.bootState.getSnapshot().phase).toBe('ready');
  });

  it('publishes initialization errors separately and can retry', async () => {
    const initialize = vi.fn(async () => {}).mockRejectedValueOnce(new Error('offline'));
    const { engine } = createTestGame(initialize);
    const initial = engine.getSnapshot();
    await expect(engine.boot()).rejects.toThrow('offline');
    expect(engine.bootState.getSnapshot()).toMatchObject({
      phase: 'error',
      error: { at: 'initialize', retryable: true },
    });
    expect(engine.getSnapshot()).toBe(initial);
    await engine.bootState.retry();
    expect(engine.getSnapshot().phase).toBe('title');
  });

  it('disposes during boot without publishing late snapshots', async () => {
    const gate = deferred();
    const cancel = vi.fn();
    const { engine } = createTestGame(async (task) => {
      task.onCancel(cancel);
      await gate.promise;
    });
    const changed = vi.fn();
    const pending = engine.boot();
    engine.subscribe(changed);
    engine.bootState.subscribe(changed);
    await Promise.resolve();
    await engine.dispose();
    expect(cancel).toHaveBeenCalledOnce();
    gate.resolve();
    await pending;
    await engine.bootState.retry();
    expect(changed).not.toHaveBeenCalled();
    expect(engine.getSnapshot().phase).toBe('idle');
  });

  it('keeps a single cleanup promise even if a disposer re-enters and another fails', async () => {
    const { engine, context } = createTestGame();
    let repeated: Promise<void> | undefined;
    context.onDispose(() => {
      repeated = engine.dispose();
    });
    context.onDispose(() => {
      throw new Error('cleanup');
    });
    const last = vi.fn();
    context.onDispose(last);
    const done = engine.dispose();
    expect(done).toBe(repeated);
    await expect(done).rejects.toThrow('cleanup');
    expect(last).toHaveBeenCalledOnce();
    sessions.splice(sessions.indexOf(engine), 1);
  });

  it('drains accepted writes in order, including after failure, and refuses new work', async () => {
    const gate = deferred();
    const { engine, context } = createTestGame();
    const other = createTestGame();
    const order: string[] = [];
    const failed = context.enqueueWrite(async () => {
      await gate.promise;
      order.push('failed');
      throw new Error('full');
    });
    const next = context.enqueueWrite(async () => {
      order.push('saved');
    });
    const done = engine.dispose();
    expect(engine.dispose()).toBe(done);
    const drained = done.then(() => order.push('disposed'));
    await expect(context.enqueueWrite(async () => order.push('late'))).rejects.toThrow('disposed');
    await other.context.enqueueWrite(async () => order.push('other'));
    expect(order).toEqual(['other']);
    gate.resolve();
    await expect(failed).rejects.toThrow('full');
    await Promise.all([next, drained]);
    expect(order).toEqual(['other', 'failed', 'saved', 'disposed']);
  });
});
