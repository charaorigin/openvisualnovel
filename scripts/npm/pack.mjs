import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import { join } from 'node:path';
import { safeChild } from '../../packages/builder/src/config/paths.mjs';
import { json } from '../../packages/builder/src/tools/hash.mjs';

const dest = safeChild(await fs.realpath('.'), 'artifacts/npm/tarballs');
await fs.mkdir(dest, {recursive:true});
const results = [];
for (const id of ['parser', 'template', 'builder', 'cli', 'openvn']) {
  const [result] = JSON.parse(execFileSync(process.execPath, [process.env.npm_execpath,
    'pack','./artifacts/npm/stage/'+id,'--json','--pack-destination',dest], {encoding:'utf8'}));
  console.log(result.filename, result.size, result.integrity);
  results.push(result);
}
await json(join(dest,'pack.json'),results);
