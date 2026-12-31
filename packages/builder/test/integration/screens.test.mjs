import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { mergeScreens, prepareOptionalAssets } from '../../../openvn/scripts/prepare-public.mjs';
import { json, manifest } from '../../src/tools/hash.mjs';
import { references } from '../../src/analysis/references.mjs';
import { defaultScreens, optionalScreens } from '../../src/analysis/react-screens.mjs';
import { defaultPreset, optionalVariants } from '@charaorigin/openvn-react/screens';

test('独立分析器的屏幕清单与 React 包的预设一致', () => {
  function variantIds(preset) {
    const result = {};
    for (const [slot, variants] of Object.entries(preset)) {
      result[slot] = Object.keys(variants).sort();
    }
    return result;
  }
  const expected = {};
  for (const [slot, id] of Object.entries(defaultScreens)) {
    expected[slot] = [id];
  }
  assert.deepEqual(variantIds(defaultPreset), expected);
  assert.deepEqual(variantIds(optionalVariants), optionalScreens);
});

test('预设由构建补齐，缺失的作者屏幕和不完整的同名覆盖仍会报告', async (t) => {
  const game = await fs.mkdtemp(join(tmpdir(), 'OpenVN screen analysis '));
  t.after(() => fs.rm(game, { recursive: true, force: true }));
  const template = 'template/template.json';
  await json(join(game, template), {
    screens: {
      title: 'default',
      choose: 'sleek-dark',
      textbox: 'classic',
      load: 'custom',
    },
  });
  const files = ['scene/start.txt', template, 'template/screens/textbox/classic/index.js'];
  const diagnostics = [];
  const result = await references(game, files, [], [], diagnostics);
  const presets = result.records.filter((item) => item.source === 'preset');
  assert.deepEqual(
    presets.map((item) => item.jsonPath),
    ['$.screens.title', '$.screens.choose'],
  );
  assert.deepEqual(
    diagnostics.map((item) => item.jsonPath),
    ['$.screens.textbox', '$.screens.load'],
  );
});

test('精简作品补齐空样式和动画表，再次装配时保留作者修改', async (t) => {
  const directory = await fs.mkdtemp(join(tmpdir(), 'OpenVN public '));
  t.after(() => fs.rm(directory, { recursive: true, force: true }));
  await fs.mkdir(join(directory, 'game'));
  const style = join(directory, 'game/userStyleSheet.css');
  const table = join(directory, 'game/animation/animationTable.json');
  prepareOptionalAssets(directory);
  assert.equal(await fs.readFile(style, 'utf8'), '');
  assert.deepEqual(JSON.parse(await fs.readFile(table, 'utf8')), []);
  await fs.writeFile(style, '.title { color: red; }');
  await fs.writeFile(table, '["custom"]');
  const before = await manifest(directory);
  prepareOptionalAssets(directory);
  assert.deepEqual(await manifest(directory), before);
});

async function createVariant(root, variantId, content) {
  const directory = join(root, 'title', variantId);
  await json(join(directory, 'openvn-screen.json'), {
    screen: 'title',
    variantId,
    entry: 'index.js',
    style: 'style.scss',
  });
  await fs.writeFile(join(directory, 'index.js'), 'export default "' + content + '";');
  await fs.writeFile(join(directory, 'style.scss'), '/* ' + content + ' */');
}

test('同名和独立作者界面完整保留，缺失的内置界面从生成目录补齐', async (t) => {
  const directory = await fs.mkdtemp(join(tmpdir(), 'OpenVN screens '));
  t.after(() => fs.rm(directory, { recursive: true, force: true }));

  const generated = join(directory, 'generated');
  const publicDir = join(directory, 'public');
  const template = join(publicDir, 'game/template');
  const screens = join(template, 'screens');
  await json(join(template, 'template.json'), { screens: { title: 'custom' } });
  await createVariant(generated, 'default', '内置');
  await createVariant(generated, 'classic', '其他预设');
  await createVariant(screens, 'default', '同名作者界面');
  await createVariant(screens, 'custom', '独立作者界面');

  const sameName = join(screens, 'title/default');
  const custom = join(screens, 'title/custom');
  const originalDefault = await manifest(sameName);
  const originalCustom = await manifest(custom);
  const sources = mergeScreens(generated, publicDir);

  assert.equal(sources['title/default'], 'author');
  assert.equal(sources['title/custom'], 'author');
  assert.equal(sources['title/classic'], 'generated');
  assert.deepEqual(await manifest(sameName), originalDefault);
  assert.deepEqual(await manifest(custom), originalCustom);
  assert.deepEqual(
    await manifest(join(screens, 'title/classic')),
    await manifest(join(generated, 'title/classic')),
  );

  await fs.unlink(join(custom, 'index.js'));
  assert.throws(() => mergeScreens(generated, publicDir), /index\.js/);
  assert.deepEqual(await manifest(sameName), originalDefault);
});
