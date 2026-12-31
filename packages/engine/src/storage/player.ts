import type { GameVariables } from '../runtime/scene.js';
import type { Intent } from '../runtime/commands.js';
import { copy } from '../session/immutable.js';
import { record, variables } from './codec.js';

interface Artwork {
  name: string;
  url: string;
  series: string;
}

export interface PlayerData {
  globalGameVar: GameVariables;
  scriptManagedGlobalVar: string[];
  optionData: Record<string, unknown>;
  appreciationData: { cg: Artwork[]; bgm: Artwork[] };
  readHistory: Record<string, string>;
}

export function playerData(value: unknown, defaults: GameVariables): PlayerData {
  const saved = copy(record(value ?? {}));
  const managed = Array.isArray(saved.scriptManagedGlobalVar)
    ? saved.scriptManagedGlobalVar.filter((key) => typeof key === 'string')
    : [];
  const globals = variables(saved.globalGameVar);
  for (const [key, defaultValue] of Object.entries(defaults)) {
    if (!managed.includes(key)) {
      globals[key] = defaultValue;
    }
  }
  const gallery = record(saved.appreciationData ?? {});
  return {
    ...saved,
    globalGameVar: globals,
    scriptManagedGlobalVar: managed,
    optionData: record(saved.optionData ?? {}),
    appreciationData: {
      cg: Array.isArray(gallery.cg) ? gallery.cg : [],
      bgm: Array.isArray(gallery.bgm) ? gallery.bgm : [],
    },
    readHistory: record(saved.readHistory ?? {}) as Record<string, string>,
  };
}

export function unlockArtwork(player: PlayerData, intent: Intent) {
  const { command, content, args } = intent;
  const list =
    command === 'unlockBgm' || command === 'bgm'
      ? player.appreciationData.bgm
      : player.appreciationData.cg;
  const name = String(args.unlockname ?? args.name ?? content);
  if (!content || list.some((item) => item.url === content && item.name === name)) {
    return false;
  }
  list.push({ name, url: content, series: String(args.series ?? 'default') });
  return true;
}

// The original player format stores each scene's little-endian bitset as Base64.
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

export function updateReadHistory(
  player: PlayerData,
  scene: string,
  index: number,
  length: number,
) {
  const encoded = String(player.readHistory[scene] ?? '');
  const bytes = new Uint8Array(
    Math.max(Math.ceil(length / 8), Math.floor((encoded.replace(/=+$/, '').length * 6) / 8)),
  );
  let buffer = 0;
  let bits = 0;
  let offset = 0;
  for (const char of encoded) {
    const digit = alphabet.indexOf(char);
    if (digit < 0) {
      break;
    }
    buffer = (buffer << 6) | digit;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes[offset++] = buffer >> bits;
    }
  }
  const mask = 1 << index % 8;
  if (bytes[index >> 3] & mask) {
    return false;
  }
  bytes[index >> 3] |= mask;
  let result = '';
  for (let i = 0; i < bytes.length; i += 3) {
    const value = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
    result += alphabet[value >> 18];
    result += alphabet[(value >> 12) & 63];
    result += i + 1 < bytes.length ? alphabet[(value >> 6) & 63] : '=';
    result += i + 2 < bytes.length ? alphabet[value & 63] : '=';
  }
  player.readHistory[scene] = result;
  return true;
}
