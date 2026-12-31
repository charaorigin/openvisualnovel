import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import Ajv from 'ajv';
import schema from '../../schemas/config.schema.json' with { type: 'json' };
import { fail, guard, canonical } from './paths.mjs';

export const root = canonical(resolve(import.meta.dirname, '../../../..'));
const workspace = resolve(root, 'packages/builder/src/config') === import.meta.dirname &&
  existsSync(resolve(root, 'packages/parser/package.json')) &&
  existsSync(resolve(root, 'package-lock.json'));

const validate = new Ajv({ allErrors: true }).compile(schema);
const defaults = {
  schemaVersion: 1,
  engineDir: 'packages/openvn',
  outputDir: 'artifacts',
  targets: ['project', 'web'],
  product: { id: 'com.example.openvndemo', name: 'OpenVN', version: '1.0.0' },
  project: { archive: true },
  singleHtml: { ui: 'react', stage: 'pixi', archive: false },
  web: { base: './', archive: true, staticJs: false },
  android: { variant: 'debug', versionCode: 1 },
  electron: { platform: 'win32', arch: 'x64', format: 'nsis' },
};

function validateConfig(data) {
  if (validate(data)) {
    return;
  }

  const messages = validate.errors.map((error) => {
    const field = error.params.additionalProperty ?? '';
    const location = ['$' + error.instancePath, field].filter(Boolean).join('/');
    return `${location} ${error.message} ${JSON.stringify(error.params)}`;
  });
  fail('INVALID_CONFIG', messages.join(', '));
}

function readConfig(path, explicit) {
  if (!explicit && !existsSync(path)) {
    return {};
  }

  try {
    return JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
  } catch (error) {
    fail('CONFIG_READ', path + ' ' + error.message);
  }
}

export function load(options = {}) {
  const explicit = options.config !== undefined;
  const path = explicit ? resolve(options.config) : resolve(workspace && !existsSync('openvn.build.json') ? root : process.cwd(), 'openvn.build.json');
  const directory = dirname(path);
  const file = readConfig(path, explicit);
  validateConfig(file);

  // 每组保留未被用户覆盖的默认值，目标列表则整体替换。
  const config = { ...defaults, ...file };
  for (const group of ['product', 'project', 'web', 'singleHtml', 'android', 'electron']) {
    config[group] = { ...defaults[group], ...file[group] };
  }

  const targets = options.targets ?? options.target;
  if (targets !== undefined) {
    config.targets = typeof targets === 'string' ? targets.split(',').map((name) => name.trim()) : targets;
  }
  if (options.variant !== undefined) {
    config.android.variant = options.variant;
  }
  if (options.staticJs !== undefined) {
    config.web.staticJs = options.staticJs;
  }
  config.electron.chinaMirrors ??= !process.env.CI || process.env.CI === 'false';
  if (options.chinaMirrors !== undefined) {
    config.electron.chinaMirrors = options.chinaMirrors;
  }
  for (const key of ['gameDir', 'outputDir', 'engineDir']) {
    if (options[key] !== undefined) {
      config[key] = options[key];
    }
  }

  validateConfig(config);
  config.targets = [...new Set(config.targets)];
  if (options.staticJs && !config.targets.includes('web')) {
    fail('OPTION_CONFLICT', '--static-js requires web');
  }
  if (options.variant !== undefined && !config.targets.includes('android')) {
    fail('OPTION_CONFLICT', '--variant requires android');
  }

  if (!workspace && !file.engineDir && !options.engineDir) config.engineDir = undefined;
  if (!workspace) config.gameDir ??= 'game';
  config.engineDir = config.engineDir && resolve(directory, config.engineDir);
  config.outputDir = resolve(directory, config.outputDir);
  config.gameDir = config.gameDir ? resolve(directory, config.gameDir) : resolve(config.engineDir, 'public/game');
  return guard({ ...config, root: workspace ? root : canonical(directory), standalone: !workspace });
}
