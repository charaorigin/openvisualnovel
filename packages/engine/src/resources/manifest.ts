import { BootError } from '../boot/controller.js';

export interface FileEntry {
  id: string;
  offset: number;
  size: number;
  mime: string;
}

export interface Pack {
  id: string;
  path: string;
  codec: 'gzip' | 'raw';
  packedBytes: number;
  unpackedBytes: number;
  sha256: string;
  files: FileEntry[];
}

export interface Manifest {
  schemaVersion: 1;
  gameId: string;
  release: string;
  base: string;
  preload: 'all';
  packs: Pack[];
}

export interface Limits {
  packedBytes: number;
  unpackedBytes: number;
  totalBytes: number;
  files: number;
  packs: number;
}

const defaults: Limits = {
  packedBytes: 128 * 1024 * 1024,
  unpackedBytes: 256 * 1024 * 1024,
  totalBytes: 2 * 1024 * 1024 * 1024,
  files: 50000,
  packs: 4096,
};

function invalid(detail: string): never {
  throw new BootError('manifest', 'Invalid manifest: ' + detail, undefined, false);
}

function object(value: unknown): Record<string, unknown> {
  if (!value || Array.isArray(value) || typeof value !== 'object') {
    invalid('object');
  }
  return value as Record<string, unknown>;
}

function bytes(value: unknown, limit: number): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0 || value > limit) {
    invalid('byte range');
  }
  return value;
}

function identifier(value: unknown): string {
  if (typeof value !== 'string' || !value.trim() || value.length > 1024) {
    invalid('identifier');
  }
  return value;
}

function path(value: unknown): string {
  const name = identifier(value);
  if (name.trim() !== name || /[:\\?#%\u0000-\u001f]/.test(name)) {
    invalid('unsafe path ' + name);
  }
  if (name.split('/').some((part) => !part || part === '.' || part === '..')) {
    invalid(name);
  }
  return name;
}

function parseFiles(value: unknown, size: number, ids: Set<string>, limit: number) {
  if (!Array.isArray(value) || !value.length || value.length + ids.size > limit) {
    invalid('files');
  }
  const files = value.map((item) => {
    const file = object(item);
    const id = path(file.id);
    const key = id.normalize().toLowerCase();
    if (ids.has(key)) {
      invalid('duplicate file ' + id);
    }
    ids.add(key);
    const offset = bytes(file.offset, size);
    const length = bytes(file.size, size - offset);
    return { id, offset, size: length, mime: identifier(file.mime) };
  });
  let end = 0;
  for (const file of [...files].sort((a, b) => a.offset - b.offset)) {
    if (file.offset < end && file.size) {
      invalid('overlap ' + file.id);
    }
    end = Math.max(end, file.offset + file.size);
  }
  return files;
}

export function parseManifest(
  input: unknown,
  gameId: string,
  limits: Partial<Limits> = {},
): Manifest {
  const raw = object(input);
  const max = { ...defaults, ...limits };
  for (const limit of Object.values(max)) {
    bytes(limit, Number.MAX_SAFE_INTEGER);
  }
  identifier(gameId);
  if (raw.schemaVersion !== 1) {
    invalid('schemaVersion');
  }
  if (raw.gameId !== undefined && raw.gameId !== gameId) {
    invalid('gameId');
  }
  if (raw.preload !== undefined && raw.preload !== 'all') {
    invalid('preload');
  }
  if (!Array.isArray(raw.packs) || !raw.packs.length || raw.packs.length > max.packs) {
    invalid('packs');
  }

  const packIds = new Set<string>();
  const fileIds = new Set<string>();
  let total = 0;
  const packs = raw.packs.map((item): Pack => {
    const pack = object(item);
    const id = identifier(pack.id);
    if (packIds.has(id)) {
      invalid('duplicate pack ' + id);
    }
    packIds.add(id);
    const codec = pack.codec;
    if (codec !== 'gzip' && codec !== 'raw') {
      invalid('codec');
    }
    const packedBytes = bytes(pack.packedBytes, max.packedBytes);
    const unpackedBytes = bytes(pack.unpackedBytes, max.unpackedBytes);
    if (codec === 'raw' && packedBytes !== unpackedBytes) {
      invalid('raw size');
    }
    total += unpackedBytes;
    if (total > max.totalBytes) {
      invalid('total size');
    }
    const sha256 = identifier(pack.sha256).toLowerCase();
    if (!/^[0-9a-f]{64}$/.test(sha256)) {
      invalid('sha256');
    }
    return {
      id,
      path: path(pack.path),
      codec,
      packedBytes,
      unpackedBytes,
      sha256,
      files: parseFiles(pack.files, unpackedBytes, fileIds, max.files),
    };
  });

  const base = identifier(raw.base ?? './');
  const relative = base.replace(/^\.\//, '').replace(/\/$/, '');
  if (relative) {
    path(relative);
  }
  if (base.startsWith('/') || !base.endsWith('/')) {
    invalid('base');
  }
  return {
    schemaVersion: 1,
    gameId,
    release: identifier(raw.release),
    base,
    preload: 'all',
    packs,
  };
}

export function cacheKey(gameId: string, pack: Pack) {
  return JSON.stringify([
    1,
    gameId,
    pack.sha256,
    pack.codec,
    pack.packedBytes,
    pack.unpackedBytes,
    pack.files,
  ]);
}
