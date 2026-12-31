---
title: "source.mount"
description: "按启动任务挂载资源目录。"
---

# source.mount

[文档首页](../README.md) · [返回本章](README.md)

按启动任务挂载资源目录。

```text
source.mount(task: BootTask): Promise<MountedCatalog>
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `task` | `BootTask` | 引擎传入的有效启动任务 |

## 返回值与行为

创建资源目录但暂未激活版本。常规用法直接把 source 传入 createEngine，由其负责激活和释放。示例展示记录耗时的包装。

## 示例

```js
const traced = {
  gameId: source.gameId,
  async mount(task) {
    const start = performance.now()
    const catalog = await source.mount(task)
    console.log('挂载耗时', performance.now() - start)
    return catalog
  }
}
```

参照 [createPackSource](createPackSource.md) 创建 source。task 为当前启动任务，catalog 为已挂载的资源目录。
