import { it, expect } from 'vitest';
import { commands } from '@charaorigin/openvn-engine';
import { play } from '../helpers/story';

const special = new Set([
  'say',
  'choose',
  'label',
  'jumpLabel',
  'callScene',
  'changeScene',
  'return',
  'end',
  'setVar',
  'getUserInput',
  '__commment',
  'wait',
]);
it('keeps the active profile and default next flags stable', () => {
  expect(commands).toHaveLength(36);
  expect(commands.filter((row) => row.next).map((row) => row.scriptType)).toEqual([
    3, 5, 6, 8, 14, 17, 21, 22, 23, 26, 28, 30, 32, 34,
  ]);
});

for (const command of commands.filter((row) => !special.has(row.scriptString))) {
  it('delivers ' + command.scriptString + ' and honors next', async () => {
    const seen: string[] = [];
    const engine = await play(command.scriptString + ':asset;\n:下一句;', {
      onIntent: (intent) => seen.push(intent.command),
    });
    expect(seen[0]).toBe(command.scriptString);
    expect(engine.getSnapshot().dialog.includes('下一句')).toBe(command.next);
  });
}

it('skips comments and changes scenes even with an explicit next', async () => {
  const engine = await play(';comment\nchangeScene:child.txt -next;\n:错误;');
  expect(engine.getSnapshot().sceneId).toBe('child.txt');
});
