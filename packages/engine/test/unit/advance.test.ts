import { expect, it, vi } from 'vitest';
import { play } from '../helpers/story';
import { fakeClock } from '../helpers/fakeClock';

it('commits once before starting effects, and unlocks after applying them', async () => {
  const calls: string[] = [];
  const engine = await play('changeBg:bg.webp -next;\nbgm:song.ogg;\n:正文;', {
    stage: {
      commit: (stage) => {
        calls.push('commit ' + stage.bgName);
      },
      start: (intent) => {
        calls.push(intent.command);
      },
      applyEffects: () => {
        calls.push('effects');
      },
    },
    media: {
      play: (intent) => {
        calls.push(intent.content);
      },
    },
    onUnlock: (id) => calls.push('unlock ' + id),
  });
  expect(calls).toEqual([
    'commit background/bg.webp',
    'changeBg',
    'bgm/song.ogg',
    'say',
    'effects',
    'unlock start.txt',
  ]);
  expect(engine.getSnapshot().dialog).toEqual(['正文']);
});

it('first click settles text, late timeout does not advance, second click reveals a new segment', async () => {
  const { clock, timers } = fakeClock();
  const settleText = vi.fn();
  const engine = await play(':第一段;\n:第二段 -concat;\nend;', {
    clock,
    textDelay: 10,
    stage: { commit: vi.fn(), settleText },
  });
  const [late] = timers;
  engine.advance();
  late();
  expect(settleText).toHaveBeenCalledOnce();
  expect(engine.getSnapshot().dialog).toEqual(['第一段']);
  engine.advance();
  expect(engine.getSnapshot().dialog).toEqual(['第一段', '第二段']);
});

it('settles wait once and blocks manual and auto clicks when nobreak is set', async () => {
  const { clock, timers, tick } = fakeClock();
  const clicked = vi.fn();
  const engine = await play('wait:500 -nobreak;\n:下一句;\n:最后一句;', {
    clock,
    onUserAdvance: clicked,
  });
  const [timeout] = timers;
  engine.advance();
  expect(engine.getSnapshot().dialog).toEqual([]);
  timeout();
  timeout();
  tick();
  expect(engine.getSnapshot().dialog).toEqual(['下一句']);
  expect(clicked).toHaveBeenCalledOnce();
});

it('blocks all automatic paths during input and ignores stale media completions', async () => {
  const { clock, tick } = fakeClock();
  let complete!: () => void;
  const stop = vi.fn();
  const engine = await play('playVideo:clip.webm;\ngetUserInput:name -next;\n:{name};', {
    clock,
    media: {
      play(_intent, done) {
        complete = done;
        return stop;
      },
    },
  });
  engine.advance();
  complete();
  expect(stop).toHaveBeenCalledOnce();
  const input = engine.getSnapshot().input!;
  engine.setAuto(true);
  tick();
  engine.setFast(true);
  tick();
  expect(engine.getSnapshot().input).toBe(input);
  expect(engine.submitInput(input.requestId, '夜')).toBe(true);
  expect(engine.getSnapshot().dialog).toEqual(['夜']);
});

it('continues notend automatically, but cancellation never resumes a disposed session', async () => {
  const { clock, tick, timers } = fakeClock();
  const engine = await play(':前 -notend;\n:后 -concat;\nend;', { clock, textDelay: 10 });
  tick();
  expect(engine.getSnapshot().dialog).toEqual(['前', '后']);
  const [late] = timers;
  const last = engine.getSnapshot();
  await engine.dispose();
  late();
  expect(engine.getSnapshot()).toBe(last);
});

it('ignores a queued zero-duration wait after the player advances', async () => {
  const { clock, timers, tick } = fakeClock();
  const engine = await play('wait:0;\n:停在这句;\n:未读;', { clock });
  const [late] = timers;
  engine.advance();
  late();
  tick();
  expect(engine.getSnapshot().dialog).toEqual(['停在这句']);
});

it('waits for locked video playback and accepts completion once', async () => {
  let complete!: () => void;
  const engine = await play('playVideo:clip.webm -skipOff;\n:播放完毕;\n:下一句;', {
    media: {
      play(_intent, done) {
        complete = done;
      },
    },
  });
  engine.advance();
  expect(engine.getSnapshot().dialog).toEqual([]);
  complete();
  complete();
  expect(engine.getSnapshot().dialog).toEqual(['播放完毕']);
});
