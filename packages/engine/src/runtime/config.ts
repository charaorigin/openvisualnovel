import type { parser } from './commands.js';
import type { GameVariables } from './scene.js';
import { scalar } from './variables.js';

export function parseConfig(reader: ReturnType<typeof parser>, raw: string): GameVariables {
  const values: GameVariables = {};
  for (const { command, args } of reader.parseConfig(raw)) {
    if (args.length === 0) {
      continue;
    }
    values[command] = scalar(args.join('|').trim());
  }
  return values;
}
