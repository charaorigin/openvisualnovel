import { it, expect } from 'vitest';
import { play } from '../helpers/story';

it('runs both endings in concurrent sessions without exposing targets', async () => {
  const [signal, hill] = await Promise.all([play(), play()]);
  signal.advance();
  hill.advance();
  const first = signal.getSnapshot().choice!;
  const second = hill.getSnapshot().choice!;
  expect(first.options.map((item) => item.text)).toEqual(['用手电回应', '去山坡上找她']);
  expect(JSON.stringify(first)).not.toContain('signal');
  expect(signal.choose(second.requestId, '1')).toBe(false);
  expect(signal.choose(first.requestId, '1')).toBe(true);
  expect(signal.choose(first.requestId, '2')).toBe(false);
  expect(hill.choose(second.requestId, '2')).toBe(true);
  expect(signal.getSnapshot().dialog[0]).toContain('到家了');
  expect(hill.getSnapshot().dialog[0]).toContain('坡顶');
  for (const engine of [signal, hill]) {
    engine.advance();
    expect(engine.getSnapshot().phase).toBe('ended');
  }
});

it('restores caller locals and writes a return value before evaluating when', async () => {
  const engine = await play(undefined, { entry: 'parent.txt' });
  expect(engine.getSnapshot().dialog).toEqual(['子收到3']);
  engine.advance();
  await engine.idle();
  expect(engine.getSnapshot().dialog).toEqual(['父收到4']);
});

it('retains the picture after a failed transfer and retries only the destination', async () => {
  let tries = 0;
  const engine = await play(undefined, {
    source: {
      async readText(id) {
        if (id === 'scene/start.txt') {
          return ':原画面 -next;\nchoose:去:next.txt;';
        }
        if (++tries === 1) {
          throw Error('offline');
        }
        return ':抵达;';
      },
    },
  });
  const request = engine.getSnapshot().choice!;
  expect(engine.choose(request.requestId, '1')).toBe(true);
  expect(engine.getSnapshot().busy).toBe(true);
  await engine.idle();
  expect(engine.getSnapshot()).toMatchObject({
    dialog: ['原画面'],
    choice: null,
    error: 'Error: offline',
  });
  expect(engine.choose(request.requestId, '1')).toBe(false);
  await engine.retryScene();
  expect(engine.getSnapshot().dialog).toEqual(['抵达']);
});

it('bounds synchronous loops and recursive calls', async () => {
  const loop = await play('label:a;\njumpLabel:a;');
  expect(loop.getSnapshot().error).toContain('1000');
  const recursion = await play('callScene:start.txt;');
  expect(recursion.getSnapshot().error).toContain('64');
});
