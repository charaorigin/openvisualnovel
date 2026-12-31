import fs from 'node:fs/promises';
import { extname, join } from 'node:path';
import { gzipSync, gunzipSync } from 'node:zlib';
import { digest, hash, json, manifest, read } from '../tools/hash.mjs';

const types = {
  txt: 'text/plain',
  json: 'application/json',
  js: 'text/javascript',
  mjs: 'text/javascript',
  css: 'text/css',
  scss: 'text/plain',
  svg: 'image/svg+xml',
  webp: 'image/webp',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  gif: 'image/gif',
  avif: 'image/avif',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  ogg: 'audio/ogg',
  m4a: 'audio/mp4',
  mp4: 'video/mp4',
  webm: 'video/webm',
  woff: 'font/woff',
  woff2: 'font/woff2',
};
const chunkSize = 16 * 1024 * 1024;

export async function writeStaticPacks(content, output, signal) {
  const { base, packs } = await read(join(content, 'manifest.json'));
  await fs.mkdir(output, { recursive: true });
  const written = new Set();
  for (const pack of packs) {
    signal?.throwIfAborted();
    if (written.has(pack.sha256)) continue;
    const bytes = await fs.readFile(join(content, base, pack.path));
    if (bytes.length !== pack.packedBytes || digest(bytes) !== pack.sha256) {
      throw Error('Invalid pack: ' + pack.path);
    }
    const script = 'document.currentScript.openvnPack="' + bytes.toString('base64') + '";\n';
    const file = join(output, pack.sha256 + '.js');
    await fs.writeFile(file, script, { flag: 'wx' });
    if ((await hash(file)) !== digest(script)) throw Error('Invalid script: ' + pack.id);
    written.add(pack.sha256);
  }
}

function groups(files) {
  const batches = [];
  const current = new Map();
  for (const file of files) {
    const ext = extname(file.path).slice(1).toLowerCase();
    const mime = types[ext] ?? 'application/octet-stream';
    const codec = /^(text\/|application\/json|image\/svg)/.test(mime) ? 'gzip' : 'raw';
    let batch = current.get(codec);
    if (file.bytes > 128 * 1024 * 1024) {
      throw Error('File exceeds pack limit: ' + file.path);
    }
    if (!batch || batch.size + file.bytes > chunkSize) {
      batch = { codec, size: 0, files: [] };
      current.set(codec, batch);
      batches.push(batch);
    }
    batch.files.push({ id: file.path, offset: batch.size, size: file.bytes, mime });
    batch.size += file.bytes;
  }
  return batches;
}

export async function verifyPack(directory, pack, hashes) {
  const bytes = await fs.readFile(join(directory, pack.path));
  if (bytes.length !== pack.packedBytes || digest(bytes) !== pack.sha256) {
    throw Error('Invalid pack: ' + pack.path);
  }
  const raw = pack.codec === 'gzip' ? gunzipSync(bytes) : bytes;
  if (raw.length !== pack.unpackedBytes) {
    throw Error('Invalid unpacked size: ' + pack.path);
  }
  for (const { id, offset, size } of pack.files) {
    if (digest(raw.subarray(offset, offset + size)) !== hashes.get(id)) {
      throw Error('Invalid packed resource: ' + id);
    }
  }
}

export async function packContent(game, output, gameId, parseManifest) {
  const input = await manifest(game);
  const hashes = new Map(input.files.map((file) => [file.path, file.sha256]));
  const release = input.digest.slice(0, 24);
  const base = 'releases/' + release + '/';
  const directory = join(output, base);
  await fs.mkdir(directory, { recursive: true });
  const packs = [];

  for (const { codec, size, files } of groups(input.files)) {
    const parts = [];
    for (const file of files) {
      parts.push(await fs.readFile(join(game, file.id)));
    }
    const raw = Buffer.concat(parts);
    const bytes = codec === 'gzip' ? gzipSync(raw) : raw;
    const sha256 = digest(bytes);
    const path = sha256 + '.pack';
    const pack = {
      id: 'pack-' + packs.length,
      path,
      codec,
      files,
      sha256,
      packedBytes: bytes.length,
      unpackedBytes: size,
    };
    await fs.writeFile(join(directory, path), bytes);
    await verifyPack(directory, pack, hashes);
    packs.push(pack);
  }

  // Validate with the exact reader used by the player before publishing the manifest.
  const data = parseManifest(
    { schemaVersion: 1, gameId, release, base, preload: 'all', packs },
    gameId,
  );
  if (data.packs.flatMap((pack) => pack.files).length !== hashes.size) {
    throw Error('Incomplete release');
  }
  if (Buffer.byteLength(JSON.stringify(data, null, 2)) >= 8 * 1024 * 1024) {
    throw Error('Manifest too large');
  }
  await json(join(output, 'manifest.json'), data);
  return data;
}
