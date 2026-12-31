import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import test from 'node:test';
import { root, load } from '../../src/config/load.mjs';
import { plan } from '../../src/pipeline/plan.mjs';
import { choices } from '../../src/analysis/references.mjs';

function cli(...args) {
  return cliWithEnv({}, ...args);
}

function cliWithEnv(env, ...args) {
  return spawnSync(process.execPath, [join(root, 'packages/builder/bin/openvn-builder.mjs'), ...args], {
    env: { ...process.env, ...env },
    encoding: 'utf8',
    windowsHide: true,
  });
}

test('帮助与版本不依赖构建任务，未知命令以 2 退出', () => {
  assert.match(cli('--help').stdout, /doctor/);
  assert.equal(cli('--version').status, 0);
  const result = cli('unknown', '--json');
  assert.equal(result.status, 2);
  assert.equal(JSON.parse(result.stdout).code, 'INVALID_ARGUMENT');
});

test('配置拒绝空目标、错误目标、选项冲突和危险输出', () => {
  for (const target of ['', 'web,', 'desktop']) {
    assert.throws(() => load({ target }), { code: 'INVALID_CONFIG' });
  }
  assert.throws(() => load({ target: 'web', variant: 'release' }), { code: 'OPTION_CONFLICT' });
  assert.throws(() => load({ outputDir: root }), { code: 'UNSAFE_OUTPUT' });
});

test('Electron 在 CI 默认使用官方源，本地默认启用国内镜像，允许显式覆盖', () => {
  assert.equal(load({ target: 'electron', chinaMirrors: true }).electron.chinaMirrors, true);
  assert.equal(load({ target: 'electron', chinaMirrors: false }).electron.chinaMirrors, false);
  const supported = process.platform === 'win32' && process.arch === 'x64';
  function mirrors(CI, ...args) {
    const result = cliWithEnv({ CI }, 'doctor', '--target=electron', '--json', ...args);
    assert.equal(result.status, supported ? 0 : 1, result.stderr || result.stdout);
    const { checks, config } = JSON.parse(result.stdout);
    assert.deepEqual(
      checks.filter((check) => check.status === 'error').map((check) => check.id),
      supported ? [] : ['WINDOWS_REQUIRED'],
    );
    return config.electron.chinaMirrors;
  }
  assert.equal(mirrors('true'), false);
  assert.equal(mirrors(undefined), true);
  assert.equal(mirrors(undefined, '--no-cn-mirrors'), false);
});

test('静态 JS 仅改变 Web 交付，原生宿主仍使用共享基础包', () => {
  assert.equal(load({ target: 'web' }).web.staticJs, false);
  assert.throws(() => load({ target: 'web', staticJs: 'yes' }), { code: 'INVALID_CONFIG' });
  assert.throws(() => load({ target: 'electron', staticJs: true }), { code: 'OPTION_CONFLICT' });
  const result = cli('build', '--target=web', '--static-js', '--dry-run', '--json');
  assert.equal(result.status, 0, result.stderr);
  const { config, tasks } = JSON.parse(result.stdout);
  assert.equal(config.web.staticJs, true);
  assert.deepEqual(tasks.map((task) => task.id), ['snapshot', 'analysis', 'web']);
  const mixed = plan(['android', 'web', 'electron'], undefined, config.web);
  assert.deepEqual(mixed.find((task) => task.id === 'web').deps, ['analysis']);
  for (const host of ['android', 'electron']) {
    assert.deepEqual(mixed.find((task) => task.id === host).deps, ['web-base']);
  }
});

test('任务图去重、隔离源码导出，并检查循环依赖', () => {
  const { targets } = load({ target: 'web,electron,web' });
  assert.deepEqual(targets, ['web', 'electron']);
  assert.equal(plan(targets).filter((task) => task.id === 'web-base').length, 1);
  assert.deepEqual(
    plan(['project']).map((task) => task.id),
    ['snapshot', 'analysis', 'project'],
  );
  assert.throws(() => plan(['a'], { a: ['b'], b: ['a'] }), /a -> b -> a/);
  const reversed = plan(['web', 'project']).map((task) => task.id);
  assert.ok(reversed.indexOf('project') < reversed.indexOf('web-base'));
});

test('条件、转义、标签及场景按选项拆分', () => {
  const options = choices(String.raw`(x>0)->甲\:乙\|丙:signal | 下山:chapter/end.txt | 无目标`);
  assert.equal(options[0].condition, '(x>0)');
  assert.equal(options[0].raw, 'signal');
  assert.equal(options[0].kind, 'label');
  assert.equal(options[1].raw, 'chapter/end.txt');
  assert.equal(options[2].raw, undefined);
});
