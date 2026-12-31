import fs from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { run } from '../../src/tools/process.mjs';

if (!process.argv[2]) {
  throw Error('请指定 electron/win32-x64/app/ 内的可执行文件');
}
const executable = resolve(process.argv[2]);
const directory = await fs.mkdtemp(join(tmpdir(), 'OpenVN desktop '));
const log = join(directory, 'electron.log');
try {
  const args = ['--openvn-smoke', '--user-data-dir=' + join(directory, 'profile')];
  const output = await run(dirname(executable), executable, args, undefined, {}, 60000);
  await fs.writeFile(log, output);
  console.log('Electron 启动检查通过', log);
} catch (error) {
  await fs.writeFile(log, error.message);
  console.error('Electron 检查失败', log);
  throw error;
} finally {
  await fs.rm(join(directory, 'profile'), { recursive: true, force: true, maxRetries: 4 });
}
