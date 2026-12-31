import fs from 'node:fs/promises';
import { join } from 'node:path';
import { read, json, manifest } from '../tools/hash.mjs';
import { gamePath } from '../pipeline/snapshot.mjs';

export async function project({ source, c, analysis, input, signal }, dest) {
  await fs.cp(source, dest, { recursive: true });
  if ((await manifest(dest, signal)).digest !== input.digest) throw Error('Source copy mismatch');
  const { root, standalone, ...config } = c;
  const engine = await read(join(dest, 'packages/openvn/package.json'));
  const parser = await read(join(dest, 'packages/parser/package.json'));
  await json(join(dest, 'openvn.build.json'), {
    ...config,
    gameDir: gamePath,
    outputDir: 'artifacts',
    engineDir: 'packages/openvn',
  });
  await json(join(dest, '.openvn/project.json'), {
    schemaVersion: 1,
    engineVersion: engine.version,
    parserVersion: parser.version,
    templateVersion: engine.templateVersion,
    gameDir: gamePath,
    entry: 'scene/start.txt',
    indexDir: '.openvn/index',
    indexSchemaVersion: 1,
  });
  await fs.cp(analysis, join(dest, '.openvn/index'), { recursive: true });
  await fs.writeFile(
    join(dest, 'README.md'),
    [
      '# ' + c.product.name,
      '',
      '使用 Node.js 24，在此目录运行 npm ci，然后运行 npm run dev。',
      '作品目录为 ' + gamePath + '，入口为 scene/start.txt。请保留自定义界面和授权文件。',
      '运行 npm run parser:build 后可用 npm run builder -- inspect 检查脚本。',
      '运行 npm run builder -- build --target web 生成网站。详见 packages/builder/README.md。',
      '索引仅供参考，修改剧情请编辑原始文本。发布前核对 LICENSE 及第三方素材许可。',
    ].join('\n'),
  );
}
