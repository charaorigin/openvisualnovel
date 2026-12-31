#!/usr/bin/env node
import pkg from '../package.json' with { type: 'json' };
import { run } from '../src/run.mjs';

const help = `OpenVN ${pkg.version}
  openvn 和 openvn-cli 是同一命令，以下用法均可互换。

  openvn init <目录>       从模板创建独立项目（别名 create，空目录可用 .）
  openvn install          安装当前作品依赖
  openvn dev [--port N]   开发预览，保存后自动刷新
  openvn typecheck        检查 TypeScript
  openvn build            编译静态网站到 dist/
  openvn preview [--port N]  预览已编译的网站
  openvn doctor           检查构建环境
  openvn inspect          检查剧本与资源
  openvn export --target project,web,single-html,electron,android
  openvn --help | --version`;

try {
  const [command, ...args] = process.argv.slice(2);
  if (!command || ['help', '-h', '--help'].includes(command) || args.includes('--help')) {
    console.log(help);
  } else if (command === '-v' || command === '--version') {
    console.log(pkg.version);
  } else if (command === 'init' || command === 'create') {
    if (args.length !== 1 || !args[0].trim() || args[0].startsWith('-')) {
      throw Error('用法：openvn init <目录>');
    }
    const { init } = await import('../src/init.mjs');
    await init(args[0]);
  } else {
    await run(command, args);
  }
} catch (error) {
  console.error('OpenVN:', error.message);
  process.exitCode = 1;
}
