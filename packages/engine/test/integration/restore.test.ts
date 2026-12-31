import { expect, it, vi } from 'vitest';
import { memoryStorage } from '@charaorigin/openvn-engine';
import { game, play } from '../helpers/story';
import legacy from '../fixtures/legacy-save.json';
import { fakeClock } from '../helpers/fakeClock';

it('restores legacy locals, figures, segments and choices without storing temporary IDs', async () => {
  const storage = memoryStorage();
  await storage.setItem('test-saves0', legacy);
  const engine = await play(undefined, { storage, gameKey: 'test' });
  await engine.load(0);
  const view = engine.getSnapshot();
  expect(view.dialog).toEqual(['灯', '塔']);
  expect(view.stage!.layers['figure:left'].content).toBe('figure/light.png');
  expect(view.stage!.GameVar.score).toBe(5);
  expect(engine.getBacklog()).toHaveLength(1);
  await engine.save(1);
  const saved = await storage.getItem('test-saves1');
  expect(saved).toMatchObject({ version: 1, sceneData: { currentLocals: {} } });
  expect(JSON.stringify(saved)).not.toMatch(/requestId|blob:|targetScene/);
  const first = view.choice!;
  expect(engine.choose(first.requestId, '1')).toBe(true);
  await engine.load(1);
  expect(engine.choose(first.requestId, '2')).toBe(false);
  expect(engine.choose(engine.getSnapshot().choice!.requestId, '2')).toBe(true);
  expect(engine.getSnapshot().dialog[0]).toContain('坡顶');
});

it('preserves the latest load when an older scene finishes last', async () => {
  const storage = memoryStorage();
  let resolve!: (text: string) => void;
  let entered!: () => void;
  const waiting = new Promise<void>((done) => {
    entered = done;
  });
  const engine = await play(undefined, {
    storage,
    source: {
      async readText(id) {
        if (id === 'scene/slow.txt') {
          entered();
          return new Promise<string>((done) => {
            resolve = done;
          });
        }
        return ':当前;\n:下一句;';
      },
    },
  });
  await engine.save(2);
  const older = structuredClone(legacy);
  older.sceneData.sceneUrl = 'slow.txt';
  await storage.setItem('openvn-saves1', older);
  const late = engine.load(1);
  await waiting;
  await engine.load(2);
  const latest = engine.getSnapshot();
  resolve(':旧;\n:档;');
  await late;
  expect(engine.getSnapshot()).toBe(latest);
  expect(engine.getBacklog()[0].nowStageState.showText).toBe('当前');
  expect(latest.stage!.GameVar).toEqual({});
});

it('rejects invalid saves without cancelling the active performance', async () => {
  const { clock, tick } = fakeClock();
  const storage = memoryStorage();
  const engine = await play('wait:20;\n:完成;', { storage, clock });
  const original = engine.getSnapshot();
  await storage.setItem('openvn-saves1', {
    ...legacy,
    sceneData: { sceneName: 'start.txt', currentSentenceId: 1000 },
  });
  await expect(engine.load(1)).rejects.toThrow('INVALID_SAVE');
  expect(engine.getSnapshot()).toBe(original);
  tick();
  expect(engine.getSnapshot().dialog).toEqual(['完成']);
});

it('rejects a save while crossing scenes and restores the frame after returning', async () => {
  const engine = await play(undefined, { entry: 'parent.txt' });
  await engine.save(0);
  engine.advance();
  await expect(engine.save(5)).rejects.toMatchObject({ code: 'SCENE_BUSY' });
  await engine.idle();
  await engine.load(0);
  expect(engine.getSnapshot().dialog).toEqual(['子收到3']);
  engine.advance();
  await engine.idle();
  expect(engine.getSnapshot().dialog).toEqual(['父收到4']);
});

it('truncates backlog on rewind and never replays relative animation or concatenation', async () => {
  const seen: string[] = [];
  const engine = await play(':一;\nsetAnimation:relative -next;\n:二 -concat;\n:三;', {
    onIntent: (intent) => seen.push(intent.command),
  });
  engine.advance();
  await engine.save(1);
  engine.advance();
  expect(engine.getBacklog()).toHaveLength(3);
  await engine.rewind(1);
  expect(engine.getBacklog()).toHaveLength(2);
  expect(engine.getSnapshot().dialog).toEqual(['一', '二']);
  await engine.load(1);
  expect(seen.filter((name) => name === 'setAnimation')).toHaveLength(1);
  expect(engine.getSnapshot().dialog).toEqual(['一', '二']);
});

it('serializes quicksave removal behind an accepted save and drains on dispose', async () => {
  const storage = memoryStorage();
  const engine = await play(':第一句;', { storage });
  const saving = engine.quickSave();
  const clearing = engine.clearQuickSave();
  await engine.dispose();
  await Promise.all([saving, clearing]);
  expect(await storage.getItem('openvn-saves-fast')).toBeNull();
  await expect(engine.save(0)).rejects.toMatchObject({ code: 'NOT_READY' });
});

it('isolates numeric slots, quicksaves, nodes and other games, including holes and slots over 200', async () => {
  const storage = memoryStorage();
  const engine = await play(':开场;\n:后来;', {
    storage,
    gameKey: 'a',
    flowchart: [{ chart: 'main', node: 'start', scene: 'start.txt' }],
    thumbnail: async () => {
      throw Error('no canvas');
    },
  });
  await engine.save(0);
  await engine.save(302);
  await engine.quickSave();
  await storage.setItem('b-saves0', legacy);
  expect((await engine.listSaves()).map((item) => item.slot)).toEqual([0, 302]);
  expect((await engine.listSaves())[0].previewImage).toBe('');
  await engine.clearSaves();
  expect(await engine.listSaves()).toEqual([]);
  expect(await engine.unlockedNodes()).toEqual(['main-start']);
  expect(await storage.getItem('b-saves0')).toEqual(legacy);
  engine.advance();
  await engine.quickLoad();
  expect(engine.getSnapshot().dialog).toEqual(['开场']);
  await engine.loadNode('main', 'start');
  expect(engine.getSnapshot().dialog).toEqual(['开场']);
});

it('keeps script globals, preferences, gallery and read history outside normal saves', async () => {
  const storage = memoryStorage();
  const source = {
    async readText(id: string) {
      if (id === 'config.txt') {
        return 'Game_key:demo;\nname:默认;';
      }
      return ':你好;\nsetVar:name=小明 -global;\nunlockCg:light.png;\n:{name};';
    },
  };
  const engine = await play(undefined, { source, storage, config: 'config.txt' });
  await engine.save(3);
  engine.advance();
  await engine.updateOptions({ speed: 1 });
  await engine.load(3);
  const other = game(undefined, { source, storage, config: 'config.txt' });
  await other.boot();
  for (const instance of [engine, other]) {
    const player = instance.getPlayerData();
    expect(player.globalGameVar.name).toBe('小明');
    expect(player.optionData.speed).toBe(1);
    expect(player.appreciationData.cg[0].url).toBe('background/light.png');
    expect(player.readHistory['start.txt']).toBe('Dw==');
  }
  expect(await storage.keys()).toContain('demo-saves3');
});

it('preserves the slot summary when writing fails', async () => {
  const storage = memoryStorage();
  const engine = await play(':第一句;\n:第二句;', { storage });
  await engine.save(1);
  const original = await engine.listSaves();
  engine.advance();
  await engine.idle();
  vi.spyOn(storage, 'setItem').mockRejectedValueOnce(Error('full'));
  await expect(engine.save(1)).rejects.toMatchObject({ code: 'WRITE_FAILED' });
  expect(await engine.listSaves()).toEqual(original);
});

it('rebuilds a legacy wait and skips relative movement already stored on the stage', async () => {
  const storage = memoryStorage();
  const { clock, tick } = fakeClock();
  const engine = await play('wait:20;\n:完成;', { storage, clock });
  await storage.setItem('openvn-saves0', {
    sceneData: { sceneName: 'start.txt', currentSentenceId: 1 },
    nowStageState: {
      PerformList: [
        { script: { command: 33, content: '20', args: [{ key: 'nobreak', value: true }] } },
        { script: { command: 25, content: 'relative' } },
      ],
    },
  });
  await engine.load(0);
  engine.advance();
  expect(engine.getSnapshot().performing).toBe(true);
  tick();
  expect(engine.getSnapshot().dialog).toEqual(['完成']);
});

it('never persists temporary Blob URLs in a save', async () => {
  const storage = memoryStorage();
  const engine = await play('getUserInput:temporary;\n:确认;', { storage });
  const request = engine.getSnapshot().input!;
  engine.submitInput(request.requestId, 'blob:temporary');
  await expect(engine.save(0)).rejects.toMatchObject({ code: 'INVALID_SAVE' });
  expect(await storage.getItem('openvn-saves0')).toBeNull();
});
