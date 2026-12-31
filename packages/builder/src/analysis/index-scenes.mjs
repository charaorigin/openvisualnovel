import fs from 'node:fs/promises';
import { join } from 'node:path';
import Ajv from 'ajv';
import schema from '../../schemas/scene-index.schema.json' with { type: 'json' };
import { parser } from './parser.mjs';
import { references } from './references.mjs';
import { diagnostic } from './diagnostics.mjs';
import { json, read, walk, hash, digest } from '../tools/hash.mjs';
import { gamePath } from '../pipeline/snapshot.mjs';

const validIndex = new Ajv().compile(schema);
const decoder = new TextDecoder('utf8', { fatal: true });

async function readEngineCommands(standalone) {
  // 独立安装包内含命令表，不依赖未发布的引擎工作区。
  if (standalone) {
    return read(join(import.meta.dirname, '../../resources/commands.json'));
  }
  const { definitions } = await import('@charaorigin/openvn-engine/commands');
  return definitions;
}

function compareCommands(parserCommands, engineCommands) {
  const parserByName = new Map(parserCommands.map((item) => [item.scriptString, item]));
  const engineByName = new Map(engineCommands.map((item) => [item.scriptString, item]));
  const names = new Set([...parserByName.keys(), ...engineByName.keys()]);
  const differences = [];
  for (const name of names) {
    const parsed = parserByName.get(name);
    const handled = engineByName.get(name);
    if (parsed?.scriptType !== handled?.scriptType || parsed?.next !== handled?.next) {
      differences.push(name);
    }
  }
  return differences;
}

export async function analyze(ctx) {
  const { source, analysis, signal, c } = ctx;
  const game = join(source, gamePath);
  const files = await walk(game);
  const { instance, commands, ...meta } = await parser();
  const diagnostics = [];
  const scenes = [];
  let config = [];
  try {
    config = instance.parseConfig(decoder.decode(await fs.readFile(join(game, 'config.txt'))));
  } catch (e) {
    diagnostics.push(diagnostic('CONFIG_PARSE', 'config.txt', e.message));
  }
  const engine = await readEngineCommands(c.standalone);
  const differences = compareCommands(commands, engine);
  await json(join(analysis, 'commands.json'), { commands, engine, differences });
  let reused = 0;
  for (const path of files.filter((p) => /^scene\/.*\.txt$/i.test(p)).sort()) {
    signal?.throwIfAborted();
    const name = path.slice(6);
    const key = 'scenes/' + name + '.json';
    const file = join(game, path);
    const header = { schemaVersion: 1, source: path, sha256: await hash(file), ...meta };
    const cacheKey = digest(JSON.stringify(header));
    let index;
    try {
      const old = await read(join(c.root, '.openvn/index', key));
      if (
        validIndex(old) &&
        Object.entries(header).every(([field, value]) => old[field] === value) &&
        old.cacheKey === cacheKey &&
        old.status === 'ok' &&
        digest(JSON.stringify(old.scene)) === old.sceneDigest
      ) {
        index = old;
        reused++;
      }
    } catch (error) {
      // 缓存丢失或 JSON 不完整时，直接从原文重建。
      if (error.code !== 'ENOENT' && !(error instanceof SyntaxError)) {
        throw error;
      }
    }
    if (!index) {
      try {
        const scene = instance.parse(decoder.decode(await fs.readFile(file)), name, './game/' + path);
        index = { ...header, cacheKey, status: 'ok', scene, sceneDigest: digest(JSON.stringify(scene)) };
      } catch (e) {
        diagnostics.push(diagnostic('SCENE_PARSE', path, e.message));
        index = { ...header, status: 'failed' };
      }
    }
    if (index.scene) {
      scenes.push(index);
    }
    await json(join(analysis, key), index);
  }
  const refs = await references(game, files, scenes, config, diagnostics);
  const reports = { references: refs, config, diagnostics };
  for (const [name, value] of Object.entries(reports)) {
    await json(join(analysis, name + '.json'), value);
  }
  return {
    ...meta,
    count: scenes.length,
    reused,
    diagnostics,
    differences,
    external: refs.records.filter((r) => ['remote', 'dynamic'].includes(r.type)),
  };
}
