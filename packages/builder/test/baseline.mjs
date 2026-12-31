import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
const read = (p) => JSON.parse(fs.readFileSync(p));
const hash = (p) => createHash('sha256').update(fs.readFileSync(p)).digest('hex');

function tree(root) {
  const out = {};
  for (const item of fs.readdirSync(root, { recursive: true }).sort()) {
    const path = join(root, item);
    if (fs.statSync(path).isFile()) out[item.replaceAll('\\', '/')] = hash(path);
  }
  return out;
}
const [before, after] = process.argv.slice(2);
if (after) {
  const folder = 'packages/openvn/public',
    a = tree(join(before, folder)),
    b = tree(join(after, folder));
  const engine = read(join(after, 'packages/openvn/package.json'));
  const result = {
    os: process.platform,
    arch: process.arch,
    node: process.version,
    npm: process.env.npm_config_user_agent?.split(' ')[0] ?? 'npm/10.9.2',
    lock: hash(join(after, 'package-lock.json')),
    engine: engine.version,
    parser: read(join(after, 'packages/parser/package.json')).version,
    templateVersion: engine.templateVersion,
    scenes: Object.fromEntries(Object.entries(a).filter(([p]) => /^game\/scene\/.*\.txt$/.test(p))),
    changes: [...new Set([...Object.keys(a), ...Object.keys(b)])]
      .filter((k) => a[k] !== b[k])
      .map((path) => ({ path, state: !a[path] ? 'added' : !b[path] ? 'deleted' : 'changed' })),
    screens: Object.keys(b)
      .filter((k) => k.endsWith('/openvn-screen.json'))
      .map((k) => {
        const { screen, variantId, entry } = read(join(after, folder, k));
        return { screen, variantId, entry };
      }),
  };
  console.log(JSON.stringify(result, null, 2));
}
