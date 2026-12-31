import { expect, it } from 'vitest';
import { parseManifest, type Manifest } from '@charaorigin/openvn-engine';
import { sampleRelease } from '../fixtures/packs/samples.mjs';

function example(): Manifest {
  return { ...sampleRelease().manifest, gameId: 'harbor' };
}

it('normalizes a published manifest without changing the original', () => {
  const data = example();
  const result = parseManifest(data, 'harbor');
  expect(result).toEqual(data);
  expect(result.packs[0]).not.toBe(data.packs[0]);
});

it.each([
  '../file',
  '/file',
  './file',
  'a//file',
  'c:/file',
  'a\\file',
  '%2e%2e/file',
  'a?file',
  'a#file',
])('rejects unsafe resource path %s', (path) => {
  const data = example();
  data.packs[0].files[0].id = path;
  expect(() => parseManifest(data, 'harbor')).toThrow('Invalid manifest');
});

it.each([
  { schemaVersion: 2 },
  { gameId: 'wrong' },
  { release: '' },
  { preload: 'startup' },
  { base: '../' },
  { packs: [] },
])('rejects invalid manifest metadata %j', (invalid) => {
  expect(() => parseManifest({ ...example(), ...invalid }, 'harbor')).toThrow('Invalid manifest');
});

it.each([
  { id: '' },
  { id: 'cover' },
  { codec: 'zip' },
  { sha256: 'abc' },
  { packedBytes: -1 },
  { unpackedBytes: 1.5 },
  { path: 'https://other.invalid/a.pack' },
])('rejects invalid pack metadata %j', (invalid) => {
  const data = example();
  Object.assign(data.packs[0], invalid);
  expect(() => parseManifest(data, 'harbor')).toThrow('Invalid manifest');
});

it.each([{ id: 'Config.txt' }, { offset: 1 }, { size: 10000 }, { size: -1 }, { mime: undefined }])(
  'rejects invalid or conflicting file metadata %j',
  (invalid) => {
    const data = example();
    Object.assign(data.packs[1].files[1], invalid);
    expect(() => parseManifest(data, 'harbor')).toThrow('Invalid manifest');
  },
);

it.each(['packedBytes', 'unpackedBytes', 'totalBytes', 'files', 'packs'])(
  'enforces the independent %s limit',
  (name) => {
    expect(() => parseManifest(example(), 'harbor', { [name]: 1 })).toThrow('Invalid manifest');
  },
);
