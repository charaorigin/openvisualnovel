import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { createEngine } from './lib/engine.js';

const languages = [
  { code: 'zh-CN', label: '简体中文' },
  { code: 'en', label: 'English', sceneDir: 'en' },
];
const source = { readText: (id) => readFile(new URL('./game/' + id, import.meta.url), 'utf8') };
async function play(language, route, expected) {
  const engine = createEngine({ source, language, languages });
  try {
    await engine.boot();
    await engine.start();
    let chars = 0,
      lines = 0,
      step = 0;
    for (let i = 0; i < 150; i++) {
      const view = engine.getSnapshot();
      assert.equal(view.error, null);
      assert.doesNotMatch(view.dialog.join(''), /undefined|\{\w+\}/);
      assert.notEqual(view.stage.showName, 'undefined');
      if (view.phase === 'ended') {
        assert.equal(view.sceneId, expected + '.txt');
        assert.equal(
          engine.getPlayerData().appreciationData.cg[0].url,
          'background/' + expected + '.webp'
        );
        assert.equal(step, route.length);
        return { lines, chars };
      }
      if (view.choice) {
        const { requestId, options } = view.choice;
        const id = String(route[step++]);
        assert.ok(
          options.some((o) => o.id === id && !o.disabled),
          JSON.stringify({ route, step, options })
        );
        if (step === 3) {
          assert.equal(options.length, 2);
          assert.ok(!options.some((option) => option.id === String(route[1])));
        }
        if (step === route.length) {
          const hasMap = route.slice(1, 3).includes(2);
          const answered = route.at(-2) === 2;
          assert.equal(view.stage.GameVar.stamp, hasMap);
          assert.equal(view.stage.GameVar.answered, answered);
          assert.equal(options[3].disabled, !(hasMap && answered));
        }
        assert.ok(engine.choose(requestId, id));
      } else {
        chars += view.dialog.join('').length;
        lines++;
        engine.advance();
      }
      await engine.idle();
    }
    assert.fail('Story did not end');
  } finally {
    await engine.dispose();
  }
}

for (const { code } of languages) {
  const results = [];
  // 使用原始选项编号。第二轮调查隐藏已选项，灯号答对后不再重试。
  for (const first of [1, 2]) {
    for (const [a, b] of [
      [1, 2],
      [2, 1],
      [1, 3],
      [3, 1],
      [2, 3],
      [3, 2],
    ]) {
      for (const signal of [[2], [1, 2], [3, 2], [1, 1], [1, 3], [3, 1], [3, 3]]) {
        const endings = ['home', 'boat', 'paint'];
        if ([a, b].includes(2) && signal.at(-1) === 2) endings.push('stars');
        for (const [index, ending] of endings.entries()) {
          results.push(await play(code, [first, a, b, ...signal, index + 1], ending));
        }
      }
    }
  }
  for (const key of ['lines', 'chars']) {
    const values = results.map((r) => r[key]);
    console.log(code, results.length, 'routes', key, Math.min(...values), Math.max(...values));
  }
}
