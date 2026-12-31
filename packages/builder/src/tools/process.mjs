import { spawn, spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { existsSync } from 'node:fs';
const win = process.platform === 'win32';

export const npm = [
  process.env.npm_execpath,
  join(dirname(process.execPath), 'node_modules/npm/bin/npm-cli.js'),
  join(dirname(process.execPath), '../lib/node_modules/npm/bin/npm-cli.js'),
  ...(process.env.PATH || '')
    .split(win ? ';' : ':')
    .map((d) => join(d, 'node_modules/npm/bin/npm-cli.js')),
].find((p) => p && p.endsWith('npm-cli.js') && existsSync(p));

export function run(cwd, cmd, args, signal, extra = {}, timeout = 1200000) {
  signal?.throwIfAborted();
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([k]) =>
      /^(path|pathext|systemroot|windir|comspec|home|userprofile|temp|tmp|appdata|localappdata|java_home|android_home|android_sdk_root|lang|npm_config_cache|number_of_processors|programfiles.*|systemdrive|homedrive|homepath)$/i.test(
        k,
      ),
    ),
  );
  return new Promise((resolve, reject) => {
    let log = '',
      expired = false;
    const child = spawn(cmd, args, {
      cwd,
      windowsHide: true,
      detached: !win,
      env: { ...env, ...extra },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const capture = (b) => {
      log = (log + b).slice(-24000);
    };
    child.stdout.on('data', capture);
    child.stderr.on('data', capture);
    function stop() {
      if (!child.pid) return;
      if (win) spawnSync('taskkill', ['/pid', String(child.pid), '/t', '/f'], { windowsHide: true });
      else
        try {
          process.kill(-child.pid, 'SIGKILL');
        } catch {}
    }
    signal?.addEventListener('abort', stop, { once: true });
    const timer = setTimeout(() => {
      expired = true;
      stop();
    }, timeout);
    child.once('error', reject);
    child.once('close', (code) => {
      clearTimeout(timer);
      signal?.removeEventListener('abort', stop);
      if (code === 0 && !expired && !signal?.aborted) resolve(log);
      else
        reject(
          Object.assign(
            Error(
              expired
                ? 'Timeout'
                : Object.keys(extra).some((key) => /^OPENVN_(KEYSTORE|ALIAS|STORE_PASSWORD|KEY_PASSWORD)$/.test(key))
                  ? 'Signing task failed'
                  : log || 'Process failed ' + code,
            ),
            { code: 'PROCESS_FAILED' },
          ),
        );
    });
  });
}

export const install = (cwd, signal) =>
  run(cwd, process.execPath, [npm, 'ci', '--prefer-offline', '--no-audit', '--no-fund'], signal);
