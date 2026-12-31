#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { join } from 'node:path';
import * as api from '../src/index.mjs';
import pkg from '../package.json' with { type: 'json' };
const help =
  'openvn-builder doctor | inspect | build [--config path] [--game-dir path] [--output-dir path] [--target project,web,single-html,electron,android] [--static-js] [--variant debug|release] [--no-cn-mirrors] [--dry-run] [--json] [--help] [--version]';
const controller = new AbortController();
process.on('SIGINT', () => controller.abort());
process.on('SIGTERM', () => controller.abort());
const json = process.argv.includes('--json');
try {
  const options = Object.fromEntries(
    ['config', 'game-dir', 'output-dir', 'target', 'variant', 'dry-run', 'json', 'help', 'version'].map(
      (key, i) => [key, { type: i < 5 ? 'string' : 'boolean' }],
    ),
  );
  options['no-cn-mirrors'] = { type: 'boolean' };
  options['static-js'] = { type: 'boolean' };
  const {
    values: v,
    positionals: [cmd, ...extra],
  } = parseArgs({ options, allowPositionals: true });
  if (extra.length || (cmd && !['doctor', 'inspect', 'build'].includes(cmd))) throw Error(help);
  if (!cmd || v.help || v.version) {
    const info = v.version ? pkg.version : help;
    console.log(json ? JSON.stringify({ info }) : info);
  } else {
    const result = await api[cmd](
      {
        config: v.config,
        gameDir: v['game-dir'],
        outputDir: v['output-dir'],
        target: v.target,
        staticJs: v['static-js'],
        variant: v.variant,
        chinaMirrors: v['no-cn-mirrors'] ? false : undefined,
        dryRun: v['dry-run'],
      },
      { signal: controller.signal, onProgress: (e) => console.error(e.taskId, e.state) },
    );
    if (!json && result.output && result.targets?.electron) {
      console.log('构建状态', result.status);
      for (const task of result.tasks.filter((item) => item.state === 'failed')) {
        console.error(task.stage ?? task.id, task.code, task.message);
      }
      for (const [id, target] of Object.entries(result.targets)) {
        for (const path of target.artifacts) {
          if (id === 'electron' && path.endsWith('/app/')) {
            console.log('直接运行', join(result.output, path, result.product.name + '.exe'));
          } else {
            console.log(id === 'electron' ? '安装程序' : id, join(result.output, path));
          }
        }
      }
      console.log('构建报告', join(result.output, 'build-report.json'));
    } else {
      console.log(JSON.stringify(result, null, json ? 0 : 2));
    }
    process.exitCode = result.exitCode;
  }
} catch (error) {
  const code = error.code || 'INVALID_ARGUMENT';
  if (json) console.log(JSON.stringify({ code, message: error.message }));
  console.error(code, error.message);
  process.exitCode = controller.signal.aborted ? 130 : (error.exitCode ?? 2);
}
