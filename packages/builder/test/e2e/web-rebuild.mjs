import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { root } from '../../src/config/load.mjs';
import { gamePath } from '../../src/pipeline/snapshot.mjs';
import { manifest, read } from '../../src/tools/hash.mjs';
import { install, npm, run } from '../../src/tools/process.mjs';
import { extract } from './extract.mjs';

async function replaceText(file, before, after) {
  const content = await fs.readFile(file, 'utf8');
  assert.ok(content.includes(before), file);
  await fs.writeFile(file, content.replace(before, after));
}

async function changeGame(project, original) {
  const game = join(project, gamePath);
  const scene = join(game, 'scene/start.txt');
  await replaceText(scene, '你再晚来一分钟', '雨后的第二版');
  await replaceText(scene, 'pier.webp', '更新 背景.svg');
  await fs.writeFile(
    join(game, 'background/更新 背景.svg'),
    '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><rect width="1600" height="900" fill="#008877"/></svg>',
  );

  const screen = 'game/template/screens/title/default';
  const title = join(project, 'packages/openvn/public', screen);
  await fs.cp(join(original, 'web', screen), title, { recursive: true });
  const customTitle = `
export default function SecondTitle({ actions }) {
  const { react } = globalThis.__OPENVN_UI_SDK__;
  return react.createElement('button', { onClick: actions.start }, '第二版开始');
}
`;
  await fs.writeFile(join(title, 'index.js'), customTitle);
  await replaceText(
    join(project, 'packages/openvn/index.html'),
    '<title>OpenVN</title>',
    '<meta name="build-test" content="second"><title>OpenVN</title>',
  );
  await fs.appendFile(
    join(project, 'packages/openvn/src/main.react.tsx'),
    '\ndocument.documentElement.dataset.edition = "second";\n',
  );
}

async function rebuild(original, temp) {
  const first = await read(join(original, 'build-report.json'));
  const before = await manifest(join(root, gamePath));
  const project = join(temp, '编辑副本');
  await extract(join(original, 'project.zip'), project);
  await changeGame(project, original);
  console.log('副本已修改，准备安装依赖');
  await install(project);
  await run(project, process.execPath, [npm, 'run', 'parser:build']);
  const exported = await import(pathToFileURL(join(project, 'packages/builder/src/index.mjs')).href);
  const result = await exported.build(
    {
      target: 'web',
      outputDir: join(root, 'artifacts/rebuild', first.runId),
    },
    {
      onProgress: (event) => console.log(event.taskId, event.state),
    },
  );
  assert.equal(result.status, 'succeeded', JSON.stringify(result.tasks));
  assert.notEqual(first.webDigest, result.webDigest);
  assert.equal((await manifest(join(original, 'web'))).digest, first.webDigest);
  assert.deepEqual(await manifest(join(root, gamePath)), before);
  console.log('第二版站点', result.output);
}

const temp = await fs.realpath(await fs.mkdtemp(join(tmpdir(), 'OpenVN M2 ')));
try {
  await rebuild(resolve(process.argv[2]), temp);
} finally {
  await fs.rm(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
}
