import { join } from 'node:path';
import fs from 'node:fs/promises';
import { renameOutput } from '../pipeline/publish.mjs';
import { createRequire } from 'node:module';
import { install, run, npm } from '../tools/process.mjs';
import { read, hash } from '../tools/hash.mjs';
import { fail } from '../config/paths.mjs';
import { checkPublic, checkPublicInputs, validate } from './validate-web.mjs';

export { validate };

export function preparePlayer(ctx) {
  ctx.playerBuild ??= prepare(ctx);
  return ctx.playerBuild;
}

async function prepare(ctx) {
  const { source, paths, signal, index } = ctx;
  const buildWork = join(paths.targets, 'player', 'build');
  const blockers = index.diagnostics.filter((diagnostic) => diagnostic.blocks.includes('web'));
  if (blockers.length) {
    const messages = blockers.map(
      ({ file, line, message }) => file + (line ? ':' + line : '') + ' ' + message,
    );
    fail('DIAGNOSTICS', messages.join(', '), 1);
  }

  const engineDir = join(source, 'packages/openvn');
  const engine = await read(join(engineDir, 'package.json'));
  const local = createRequire(join(engineDir, 'package.json'));
  const runNode = (cwd, ...args) => run(cwd, process.execPath, args, signal);

  // 先检查输入，避免为缺少入口的作品安装整套依赖。
  await fs.mkdir(buildWork, { recursive: true });
  ctx.stage = 'public';
  await checkPublicInputs(join(engineDir, 'public'));

  ctx.stage = 'install';
  await install(source, signal);

  ctx.stage = 'parser';
  await runNode(source, npm, 'run', 'parser:build');
  const parserDigest = await hash(join(source, 'packages/parser/build/cjs/index.cjs'));
  if (parserDigest !== index.parserDigest) {
    fail('PARSER_CHANGED', '请重新运行 npm run parser:build', 1);
  }

  ctx.stage = 'runtime';
  await runNode(source, npm, 'run', 'prepare:runtime', '--workspace', './packages/openvn');
  ctx.stage = 'public';
  await runNode(engineDir, 'scripts/prepare-public.mjs', 'prepare', buildWork, ctx.c.product.id);
  const staged = await checkPublic(join(buildWork, 'public'), engine, signal);
  ctx.screens = await read(join(buildWork, 'screens.json'));

  ctx.stage = 'typescript';
  await runNode(engineDir, local.resolve('typescript/bin/tsc'), '--noEmit');

  return { buildWork, engine, engineDir, runNode, staged };
}

export async function webBase(ctx) {
  const { paths, signal } = ctx;
  const { buildWork, engine, engineDir, runNode, staged } = await preparePlayer(ctx);
  ctx.stage = 'vite';
  await runNode(engineDir, 'scripts/prepare-public.mjs', 'bundle', buildWork);

  ctx.stage = 'validate';
  await renameOutput(join(buildWork, 'web-base'), paths.sharedWeb);
  const base = await validate(paths.sharedWeb, engine, signal, staged, ctx.c.root);
  return base;
}
