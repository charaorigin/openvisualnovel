import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';

const tag = process.argv[2] ?? '';
assert.match(tag, /^v?\d+\.\d+\.\d+$/, 'Expected a stable tag such as v1.2.3');
const version = tag.replace(/^v/, '');
const root = JSON.parse(await readFile('package.json', 'utf8'));
assert.equal(root.version, version, 'Release tag must match package.json');

const archive = `artifacts/npm/tarballs/charaorigin-openvn-${version}.tgz`;
const pkg = JSON.parse(execFileSync('tar', ['-xOf', archive, 'package/package.json'], {
  encoding: 'utf8',
}));
assert.equal(pkg.name, '@charaorigin/openvn');
assert.equal(pkg.version, version);
assert.ok(!pkg.private, 'Set OPENVN_REPOSITORY before staging a local release');
console.log(`Verified ${pkg.name}@${version} for ${tag}`);
