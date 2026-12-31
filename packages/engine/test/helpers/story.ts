import { readFile } from 'node:fs/promises';
import { afterEach } from 'vitest';
import { createEngine, type StoryOptions, type Engine } from '@charaorigin/openvn-engine';

const engines = new Set<Engine>();

afterEach(async () => {
  await Promise.all([...engines].map((engine) => engine.dispose()));
  engines.clear();
});

export function game(text?: string, options: Partial<StoryOptions> = {}) {
  const engine = createEngine({
    source: {
      async readText(id) {
        if (id === 'scene/start.txt' && text !== undefined) {
          return text;
        }
        const path = id.replace(/^scene\//, '');
        return readFile(new URL('../fixtures/branch/' + path, import.meta.url), 'utf8');
      },
    },
    ...options,
  });
  engines.add(engine);
  return engine;
}

export async function play(text?: string, options: Partial<StoryOptions> = {}) {
  const engine = game(text, options);
  await engine.boot();
  await engine.start();
  return engine;
}
