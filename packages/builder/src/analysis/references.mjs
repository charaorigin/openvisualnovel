import { join, posix } from 'node:path';
import { read } from '../tools/hash.mjs';
import { fail } from '../config/paths.mjs';
import { diagnostic, runtime } from './diagnostics.mjs';
import { isBuiltinScreen } from './react-screens.mjs';

// 与引擎 ChooseOption.parse 保持一致，解析器的 subScene 仅作为差异对照。
export function choices(text) {
  return text.split(/(?<!\\)\|/).map((option) => {
    const parts = option.trim().split('->');
    const raw = (parts[1] ?? parts[0]).split(/(?<!\\):/)[1]?.trim();
    return {
      raw,
      condition: parts.length > 1 ? parts[0] : undefined,
      kind: raw?.match(/(?<!\\)\./) ? 'scene' : 'label',
    };
  });
}

function referenceType(raw) {
  if (!raw || raw === 'none') {
    return 'empty';
  }
  if (/^(https?:)?\/\//i.test(raw)) {
    return 'remote';
  }
  if (/[{}$]/.test(raw)) {
    return 'dynamic';
  }
  return 'static';
}

const missingCodes = {
  scene: 'SCENE_NOT_FOUND',
  label: 'LABEL_NOT_FOUND',
};

export async function references(game, files, scenes, config, diagnostics) {
  const paths = new Set(files);
  const records = [];
  const edges = [];

  function add(file, location, kind, raw, labels, condition) {
    const type = referenceType(raw);
    const resolved =
      type !== 'static' || kind === 'label' ? raw : posix.normalize(kind + '/' + raw);
    if (
      type === 'static' &&
      kind !== 'label' &&
      /(^|[\\/])\.\.([\\/]|$)|^[\\/]|^[a-z]:/i.test(raw)
    ) {
      fail('UNSAFE_REFERENCE', file + ' ' + raw, 1);
    }
    let exists = null;
    if (type === 'static') {
      exists = kind === 'label' ? labels.has(raw) : paths.has(resolved);
      if (kind === 'template' && location.source === 'preset') {
        exists = true;
      }
    }
    const ref = { file, ...location, kind, raw, resolved, type, exists, condition };
    records.push(ref);
    if (kind === 'scene' && file.startsWith('scene/') && type === 'static') {
      edges.push({ from: file, to: resolved, condition });
    }
    if (exists === false) {
      diagnostics.push(
        diagnostic(
          missingCodes[kind] ?? 'ASSET_NOT_FOUND',
          file,
          '请检查文件名、标签和大小写 ' + resolved,
          kind === 'template' ? [] : runtime,
          ref,
        ),
      );
    }
  }
  if (!paths.has('scene/start.txt')) {
    diagnostics.push(diagnostic('ENTRY_MISSING', 'scene/start.txt', '缺少入口'));
  }
  for (const { source, scene } of scenes) {
    const labels = new Set(
      scene.sentenceList
        .filter((sentence) => sentence.commandRaw === 'label')
        .map((sentence) => sentence.content.trim()),
    );
    for (const sentence of scene.sentenceList) {
      if (sentence.isLineBreakHolder) {
        continue;
      }
      const location = { line: sentence.startLine + 1, endLine: sentence.endLine + 1 };
      const command = sentence.commandRaw;
      if (command === 'choose') {
        const options = choices(sentence.content);
        for (const { raw, kind, condition } of options) {
          if (!raw) {
            diagnostics.push(diagnostic('UNKNOWN_CHOICE', source, '选项缺少目标', [], location));
          } else {
            add(source, location, kind, raw, labels, condition);
          }
        }
        if (
          JSON.stringify(options.filter((o) => o.kind === 'scene').map((o) => o.raw)) !==
          JSON.stringify(sentence.subScene)
        ) {
          diagnostics.push(
            diagnostic('CHOICE_DIFFERENCE', source, '解析器候选与运行时目标不同', [], location),
          );
        }
      }
      if (['callScene', 'changeScene', 'jumpLabel'].includes(command)) {
        add(
          source,
          location,
          command === 'jumpLabel' ? 'label' : 'scene',
          sentence.content.trim(),
          labels,
          sentence.args.find((a) => a.key === 'when')?.value,
        );
      }
      for (const a of sentence.sentenceAssets) {
        const kind = ['background', 'bgm', 'figure', 'scene', null, 'vocal', 'video'][a.type];
        if (kind && kind !== 'scene') {
          add(source, location, kind, a.name);
        }
      }
    }
  }
  config.forEach((item, i) => {
    if (item.command === 'Title_img') {
      add('config.txt', { jsonPath: '$[' + i + ']' }, 'background', item.args[0]);
    }
  });
  for (const file of [
    'animation/animationTable.json',
    'flowchart.json',
    'template/template.json',
  ]) {
    if (!paths.has(file)) {
      continue;
    }
    try {
      const data = await read(join(game, file));
      if (file.startsWith('animation')) {
        data.forEach((v, i) => add(file, { jsonPath: '$[' + i + ']' }, 'animation', v + '.json'));
      }
      if (file.startsWith('flowchart')) {
        data.flowcharts?.forEach((f, i) =>
          f.nodes?.forEach((n, j) => {
            if (n.data?.sceneName) {
              add(
                file,
                { jsonPath: '$.flowcharts[' + i + '].nodes[' + j + '].data.sceneName' },
                'scene',
                n.data.sceneName,
              );
            }
          }),
        );
      }
      if (file.startsWith('template')) {
        for (const [slot, id] of Object.entries(data.screens ?? {})) {
          const directory = 'screens/' + slot + '/' + id + '/';
          const location = { jsonPath: '$.screens.' + slot };
          // 即使与预设同名，作者目录也必须提供自己的元数据。
          const hasAuthorFiles = files.some((path) => path.startsWith('template/' + directory));
          if (!hasAuthorFiles && isBuiltinScreen(slot, id)) {
            location.source = 'preset';
          }
          add(file, location, 'template', directory + 'openvn-screen.json');
        }
      }
    } catch (e) {
      if (e.code === 'UNSAFE_REFERENCE') {
        throw e;
      }
      diagnostics.push(diagnostic('INVALID_JSON', file, e.message));
    }
  }
  const dynamic = records.filter((ref) => ref.type === 'dynamic' && ref.kind !== 'label');
  if (dynamic.length) {
    const declarations = paths.has('dynamic-resources.json')
      ? await read(join(game, 'dynamic-resources.json'))
      : {};
    for (const ref of dynamic) {
      const key = ref.kind + '/' + ref.raw;
      const names = declarations[key];
      if (!Array.isArray(names) || !names.length) {
        diagnostics.push(
          diagnostic(
            'DYNAMIC_RANGE',
            ref.file,
            '请在 dynamic-resources.json 中声明 ' + key,
            runtime,
            ref,
          ),
        );
        continue;
      }
      for (const name of names) {
        if (typeof name !== 'string' || referenceType(name) !== 'static') {
          fail('INVALID_RANGE', key, 1);
        }
        add(ref.file, { line: ref.line }, ref.kind, name);
      }
    }
  }
  const reachable = new Set(['scene/start.txt']);
  for (const from of reachable) {
    for (const e of edges) {
      if (e.from === from) {
        reachable.add(e.to);
      }
    }
  }
  return {
    records,
    edges,
    reachable: [...reachable],
    resources: [
      ...new Set(records.filter((r) => r.kind !== 'label' && r.resolved).map((r) => r.resolved)),
    ],
  };
}
