import { fail } from '../config/paths.mjs';

export function plan(
  targets,
  graph = {
    snapshot: [],
    analysis: ['snapshot'],
    'single-html': ['analysis'],
    project: ['analysis'],
    'web-base': ['analysis'],
    web: ['web-base'],
    android: ['web-base'],
    electron: ['web-base'],
  },
  { staticJs = false } = {},
) {
  if (staticJs) graph = { ...graph, web: ['analysis'] };
  // 从目标反向遍历依赖，Map 插入顺序就是串行执行顺序。
  const tasks = new Map();
  function visit(id, path = []) {
    if (path.includes(id)) {
      fail('CYCLE', [...path, id].join(' -> '));
    }
    if (tasks.has(id)) {
      return;
    }
    for (const d of graph[id]) {
      visit(d, [...path, id]);
    }
    tasks.set(id, { id, deps: graph[id], state: 'pending', attempts: 0 });
  }
  // Web 编译需要向副本安装依赖。先封存源码，保证目标排列不改变工程内容。
  if (targets.includes('project')) {
    visit('project');
  }
  for (const target of targets) {
    visit(target);
  }
  return [...tasks.values()];
}
