import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { load } from '../../src/config/load.mjs';
import { prepareAndroid } from '../../src/targets/android.mjs';
import { install, run } from '../../src/tools/process.mjs';
import { manifest, read } from '../../src/tools/hash.mjs';
import { workspace, prepareHost } from '../../src/pipeline/workspace.mjs';

const output = resolve(process.argv[2]);
const report = await read(join(output, 'build-report.json'));
const c = load({ target: 'android' });
const ws = await workspace(c);
try {
  const base = { root: join(output, 'web'), digest: report.webDigest };
  const ctx = { ...ws, c, source: join(output, 'project'), base };
  const host = await prepareHost(ctx, 'android');
  await prepareAndroid(ctx, host);
  await install(host);
  console.log(
    await run(host, process.execPath, [
      'node_modules/@capacitor/cli/bin/capacitor',
      'sync',
      'android',
    ])
  );
  const assets = join(host, 'android/app/src/main/assets');
  const config = await read(join(assets, 'capacitor.config.json'));
  assert.equal(config.appId, c.product.id);
  assert.deepEqual(config.server, { hostname: 'localhost', androidScheme: 'https' });
  const flag = await fs.readFile(join(assets, 'public/openvn-host.js'), 'utf8');
  assert.match(flag, /"android"/);
  assert.equal((await manifest(base.root)).digest, base.digest);
  console.log('Android sync passed');
} finally {
  await ws.cleanup();
}
