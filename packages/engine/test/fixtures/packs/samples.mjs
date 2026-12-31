import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const story = readFileSync(new URL('../branch/start.txt', import.meta.url));

export function sampleRelease(release = 'r1', fault = '') {
  const contents = new Map();
  const packs = [];

  function addPack(id, codec, entries) {
    const buffers = [];
    let offset = 0;
    const files = entries.map(([name, mime, body]) => {
      const buffer = Buffer.from(body);
      const file = { id: name, mime, offset, size: buffer.length };
      buffers.push(buffer);
      offset += buffer.length;
      return file;
    });

    const raw = Buffer.concat(buffers);
    let bytes = codec === 'gzip' ? gzipSync(raw) : raw;
    let unpackedBytes = raw.length;
    if (id === 'story' && fault === 'truncated') {
      // A valid digest isolates the gzip decoder's handling of an incomplete trailer.
      bytes = bytes.subarray(0, bytes.length - 6);
    }
    if (id === 'story' && fault === 'overflow') {
      unpackedBytes--;
      files[files.length - 1].size--;
    }
    let sha256 = createHash('sha256').update(bytes).digest('hex');
    if (id === 'story' && fault === 'digest') {
      sha256 = '0'.repeat(64);
    }

    const path = id + '.pack';
    contents.set(path, bytes);
    packs.push({ id, path, codec, packedBytes: bytes.length, unpackedBytes, sha256, files });
  }

  addPack('settings', 'raw', [['config.txt', 'text/plain', 'Game_key:harbor;']]);
  addPack('story', 'gzip', [
    ['scene/start.txt', 'text/plain', story],
    ['info.json', 'application/json', JSON.stringify({ title: '灯塔' })],
  ]);
  addPack('cover', 'raw', [['cover.txt', 'text/plain', '封面 ' + release]]);
  const manifest = { schemaVersion: 1, release, base: './files/', preload: 'all', packs };
  return { manifest, contents };
}
