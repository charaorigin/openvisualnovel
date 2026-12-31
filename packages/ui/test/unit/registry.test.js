import assert from 'node:assert/strict';
import test from 'node:test';
import { createRegistry, defaultPreset, optionalVariants } from '@charaorigin/openvn-ui';

test('同名注册须显式覆盖，乱序撤销不复活已撤销的工厂', () => {
  const registry = createRegistry(defaultPreset);
  const original = registry.resolve('choose');
  const replace = (factory) => registry.register('choose', 'default', factory, { replace: true });
  assert.throws(() => registry.register('choose', 'default', () => {}), /Duplicate/);
  const undoFirst = replace(() => {});
  const second = () => {};
  const undoSecond = replace(second);
  undoFirst();
  assert.equal(registry.resolve('choose').factory, second);
  undoSecond();
  undoFirst();
  assert.equal(registry.resolve('choose'), original);
});

test('注册表隔离，未知变体回退到该插槽的预设', () => {
  const first = createRegistry(defaultPreset);
  const second = createRegistry(defaultPreset);
  first.install(optionalVariants);
  first.select('choose', 'sleek-dark');
  assert.equal(first.resolve('choose').variant, 'sleek-dark');
  assert.equal(second.resolve('choose').variant, 'default');
  assert.equal(first.select('save', 'missing').variant, 'grid-2x5');
  assert.throws(() => first.resolve('unknown'), /Missing screen/);
});

test('所有插槽都可以在没有浏览器和引擎的环境中导入', () => {
  const ids = [
    'title',
    'textbox',
    'choose',
    'save',
    'load',
    'options',
    'flowchart',
    'menuPanel',
    'backlog',
    'extra',
    'bottomControlPanel',
    'globalDialog',
  ];
  assert.deepEqual(Object.keys(defaultPreset).sort(), ids.sort());
  const registry = createRegistry(defaultPreset);
  for (const id of ids) assert.equal(typeof registry.resolve(id).factory, 'function');
});
