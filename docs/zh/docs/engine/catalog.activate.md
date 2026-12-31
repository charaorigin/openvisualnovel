---
title: "catalog.activate"
description: "把准备好的分包版本标记为活动版本。"
---

# catalog.activate

[文档首页](../README.md) · [返回本章](README.md)

把准备好的分包版本标记为活动版本。

```text
catalog.activate(): Promise<void>
```

## 参数

无。

## 返回值与行为

只存在于 MountedCatalog。通常由启动器在 prepareTitle 成功后调用，业务侧 engine.resources 仅提供 Catalog 读取能力。

## 示例

```js
const mounted = await source.mount(task)
try {
  task.assertCurrent()
  await mounted.activate()
} finally { mounted.dispose() }
```

参照 [createPackSource](createPackSource.md) 创建 source。task 为当前启动任务，catalog 为已挂载的资源目录。
