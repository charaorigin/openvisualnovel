import { expect, it } from 'vitest';
import { play } from '../helpers/story';

const script = [
  'setVar:score=2;',
  'choose:(score<1)->隐藏:a|[score>2]->禁用:a|可用:b -defaultChoose=3 -next;',
  'label:a;',
  ':错误;',
  'label:b;',
  'getUserInput:name -defaultValue=玩家 -rule=^.{2}$ -next;',
  ':你好，{name};',
].join('\n');

it('ignores hidden, disabled, stale and invalid responses and blocks ordinary fast mode', async () => {
  const engine = await play(script);
  engine.setFast(true);
  const choice = engine.getSnapshot().choice!;
  expect(choice.options.map((option) => option.disabled)).toEqual([true, false]);
  expect(engine.choose(choice.requestId, '1')).toBe(false);
  expect(engine.choose(choice.requestId, '2')).toBe(false);
  engine.advance();
  expect(engine.choose(choice.requestId, '3')).toBe(true);
  const input = engine.getSnapshot().input!;
  engine.advance();
  expect(engine.submitInput(choice.requestId, '名字')).toBe(false);
  expect(engine.submitInput(input.requestId, '甲')).toBe(false);
  expect(engine.submitInput(input.requestId, '甲乙')).toBe(true);
  expect(engine.submitInput(input.requestId, '丙丁')).toBe(false);
  expect(engine.getSnapshot().dialog).toEqual(['你好，甲乙']);
});

it('only synthesizes validated defaults in preview', async () => {
  const valid = await play(script, { preview: true });
  expect(valid.getSnapshot().dialog).toEqual(['你好，玩家']);
  const invalid = await play(script.replace('Choose=3', 'Choose=2'), { preview: true });
  expect(invalid.getSnapshot().choice).not.toBeNull();
});
