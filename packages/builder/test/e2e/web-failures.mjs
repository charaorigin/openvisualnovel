import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { build } from '../../src/index.mjs';
import { root } from '../../src/config/load.mjs';

const temp = await fs.mkdtemp(join(tmpdir(), 'OpenVN Web failure '));
const engineDir = join(temp, 'engine');
const gameDir = join(engineDir, 'public/game');
const outputDir = join(temp, 'outputs');

async function expectFailure(stage, message) {
  const result = await build({ engineDir, gameDir, outputDir, target: 'web' });
  assert.equal(result.status, 'failed');
  const failure = result.tasks.find((task) => task.id === 'web-base');
  assert.equal(failure.stage, stage, JSON.stringify(failure));
  assert.match(failure.message, message);
  assert.equal(result.targets.web.state, 'skipped');
  assert.deepEqual(result.files, []);
  console.log(stage, '失败定位和发布阻断通过');
}

try {
  await fs.cp(join(root, 'packages/openvn'), engineDir, {
    recursive: true,
    filter: (path) => !['node_modules', 'dist'].includes(basename(path)),
  });

  const template = join(gameDir, 'template/template.json');
  const backup = join(temp, 'template.json');
  await fs.rename(template, backup);
  await expectFailure('public', /template\.json/);
  await fs.rename(backup, template);

  const invalid = join(engineDir, 'src/builder-invalid.ts');
  await fs.writeFile(invalid, "export const example: number = 'invalid';");
  await expectFailure('typescript', /builder-invalid\.ts\(1,\d+\).*TS2322/);
  await fs.unlink(invalid);

  await fs.appendFile(
    join(engineDir, 'index.html'),
    '<script type="module" src="./missing-entry.ts"></script>',
  );
  await expectFailure('vite', /missing-entry\.ts/);
} finally {
  await fs.rm(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
}
