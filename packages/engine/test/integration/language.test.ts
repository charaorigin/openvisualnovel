import { expect, it, vi } from 'vitest';
import { memoryStorage } from '@charaorigin/openvn-engine';
import { game, play } from '../helpers/story';
import { deferred } from '../helpers/deferred';

const languages = [
  { code: 'zh-CN', label: '中文' },
  { code: 'fr', label: 'Français', sceneDir: 'translations/french' },
];
const files: Record<string, string> = {
  'scene/start.txt': 'setVar:x=1;\n甲:第{x}次;\nchoose:出发:next.txt -label=去哪里？;',
  'scene/translations/french/start.txt':
    'setVar:x=1;\nA:Essai {x};\nchoose:Partir:next.txt -label=Destination;',
  'scene/translations/french/next.txt': ':Bonjour;',
};
const source = {
  async readText(id: string) {
    return files[id];
  },
};

it('switches aligned scripts without replaying intents or changing positions', async () => {
  const onIntent = vi.fn();
  const engine = await play(undefined, { languages, source, onIntent });
  engine.advance();
  const original = engine.getSnapshot();
  const calls = onIntent.mock.calls.length;
  await engine.save(1);
  await engine.setLanguage('fr');
  expect(engine.getSnapshot()).toMatchObject({
    language: 'fr',
    sceneId: 'start.txt',
    sentenceId: original.sentenceId,
    dialog: ['Essai 1'],
    stage: { showName: 'A', GameVar: { x: 1 } },
    choice: { label: 'Destination', options: [{ text: 'Partir' }] },
  });
  expect(onIntent).toHaveBeenCalledTimes(calls);
  expect(engine.getBacklog()).toHaveLength(1);
  expect(engine.choose(original.choice!.requestId, '1')).toBe(false);
  expect(engine.choose(engine.getSnapshot().choice!.requestId, '1')).toBe(true);
  await engine.idle();
  expect(engine.getSnapshot()).toMatchObject({ sceneId: 'next.txt', dialog: ['Bonjour'] });
  await engine.load(1);
  expect(engine.getSnapshot().dialog).toEqual(['Essai 1']);
  expect(engine.getSnapshot().choice?.label).toBe('Destination');
  await engine.rewind(0);
  expect(engine.getSnapshot().dialog).toEqual(['Essai 1']);
  await engine.setLanguage('zh-CN');
  expect(engine.getSnapshot().dialog).toEqual(['第1次']);
});

it('supports initial selection, title changes and old saves without language metadata', async () => {
  const storage = memoryStorage();
  const original = await play(undefined, { source, storage });
  await original.save(0);
  const engine = game(undefined, { languages, language: 'fr', source, storage });
  await engine.boot();
  expect(engine.getSnapshot().language).toBe('fr');
  await engine.setLanguage('zh-CN');
  await engine.start();
  expect(engine.getSnapshot().dialog).toEqual(['第1次']);
  await engine.setLanguage('fr');
  await engine.load(0);
  expect(engine.getSnapshot().dialog).toEqual(['Essai 1']);
});

it('updates joined dialogue and input prompts without consuming a pending request', async () => {
  const engine = await play(undefined, {
    languages,
    source: {
      async readText(id) {
        return id.includes('french')
          ? 'A:Un;\n:Deux -concat;\ngetUserInput:name -title=Nom -buttonText=OK;\n:Salut {name};'
          : '甲:一;\n:二 -concat;\ngetUserInput:name -title=名字 -buttonText=确认;\n:你好 {name};';
      },
    },
  });
  engine.advance();
  engine.advance();
  const previous = engine.getSnapshot().input!;
  await engine.setLanguage('fr');
  const view = engine.getSnapshot();
  expect(view.dialog).toEqual(['Un', 'Deux']);
  expect(view.input).toMatchObject({ title: 'Nom', buttonText: 'OK' });
  expect(engine.submitInput(previous.requestId, 'old')).toBe(false);
  expect(engine.submitInput(view.input!.requestId, 'Kim')).toBe(true);
  expect(engine.getSnapshot().dialog).toEqual(['Salut Kim']);
});

it('rejects unknown, missing or incompatible translations without changing the current view', async () => {
  const engine = await play(undefined, {
    languages: [...languages, { code: 'ja', label: '日本語', sceneDir: 'ja' }],
    source: {
      async readText(id) {
        return id.includes('french') ? ':Incorrect;' : files[id];
      },
    },
  });
  const original = engine.getSnapshot();
  await expect(engine.setLanguage('en')).rejects.toThrow('Unknown language');
  await expect(engine.setLanguage('ja')).rejects.toThrow('Missing scene');
  await expect(engine.setLanguage('fr')).rejects.toThrow('does not match');
  expect(engine.getSnapshot()).toBe(original);
  expect(() => game(undefined, { languages: [...languages, languages[0]] })).toThrow(
    'duplicate',
  );
  expect(() =>
    game(undefined, { languages: [{ ...languages[0], sceneDir: '../other' }] }),
  ).toThrow();
});

it('ignores an obsolete language read and keeps the current request usable', async () => {
  const gate = deferred();
  const engine = await play(undefined, {
    languages,
    source: {
      async readText(id) {
        if (id.includes('french')) await gate.promise;
        return files[id];
      },
    },
  });
  const pending = engine.setLanguage('fr');
  engine.advance();
  await engine.setLanguage('zh-CN');
  gate.resolve();
  await pending;
  expect(engine.getSnapshot().choice?.label).toBe('去哪里？');
});
