import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { fileURLToPath, pathToFileURL } from 'node:url';

export async function run(command, args) {
  const builder = ['doctor', 'inspect', 'export'].includes(command);
  if (!builder && !['install', 'dev', 'build', 'preview', 'typecheck'].includes(command)) {
    throw Error('未知命令 ' + command + '，运行 openvn --help 查看帮助。');
  }
  const options = ['dev', 'preview'].includes(command) ? { port: { type: 'string' } } : {};
  const { values: { port } } = parseArgs({ args: builder ? [] : args, options });
  if (port !== undefined && (!/^\d+$/.test(port) || +port < 1 || +port > 65535)) {
    throw Error('--port 需要 1 到 65535 之间的整数');
  }
  if (!existsSync('package.json') || !(JSON.parse(await readFile('package.json', 'utf8')).openvnProject)) {
    throw Error('请在独立作品的根目录运行，或先用 openvn init <目录> 创建作品。');
  }
  if (command === 'install') {
    const { npm } = await import(pathToFileURL(resolve('vendor/builder/src/tools/process.mjs')));
    if (!npm) throw Error('未找到 npm，请安装 Node.js 和 npm。');
    return execute(npm, 'install', '--prefer-offline', '--no-audit', '--no-fund');
  }
  if (!existsSync('node_modules/vite/bin/vite.js')) {
    throw Error('缺少项目依赖，请在作品目录运行 openvn install。');
  }
  if (builder) {
    return execute('vendor/builder/bin/openvn-builder.mjs', command === 'export' ? 'build' : command, ...args);
  }
  if (command === 'preview' && !existsSync('dist/index.html')) {
    throw Error('未找到 dist/index.html，请先运行 openvn build。');
  }
  function execute(script, ...args) {
    return new Promise((resolveExit, reject) => {
      const child = spawn(process.execPath, [resolve(script), ...args], {
        stdio: 'inherit',
        windowsHide: true,
      });
      const stop = () => child.kill('SIGTERM');
      process.once('SIGTERM', stop);
      child.once('error', reject);
      child.once('close', (code, signal) => {
        process.off('SIGTERM', stop);
        process.exitCode = code ?? (signal === 'SIGINT' ? 130 : 1);
        resolveExit(process.exitCode);
      });
    });
  }

  if (command === 'typecheck' || command === 'build') {
    if (await execute('node_modules/typescript/bin/tsc', '--noEmit') || command === 'typecheck') return;
  }
  const player = await import(pathToFileURL(resolve('scripts/prepare-public.mjs')));
  if (command === 'preview') {
    const server = await player.preview({
      preview: { host: '127.0.0.1', port: Number(port ?? 4173), strictPort: true },
    });
    server.printUrls();
    return;
  }
  if (command === 'dev') process.env.OPENVN_TEST_PORT = port ?? '3000';
  await player.main(command);
}

if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  run(process.argv[2], process.argv.slice(3)).catch(error => {
    console.error('OpenVN:', error.message);
    process.exitCode = 1;
  });
}
