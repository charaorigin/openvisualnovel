---
title: "task.report"
description: "报告当前启动阶段进度。"
---

# task.report

[文档首页](../README.md) · [返回本章](README.md)

报告当前启动阶段进度。

```text
task.report(progress: Progress): void
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `phase` | `Phase` | 启动阶段，如 download 或 initialize |
| `completed` | `number` | 当前完成量 |
| `total?` | `number` | 总量，未知时省略 |
| `unit?` | `string` | bytes、files 或 packs |
| `packId?` | `string` | 当前分包标识 |

## 返回值与行为

更新 [bootState](bootState.getSnapshot.md)。过期和取消任务的进度会被忽略。

## 示例

```js
task.report({ phase: 'initialize', completed: 1, total: 2, unit: 'files' })
```

示例位于 [createEngine](createEngine.md) 的 prepareTitle(catalog, task) 或自定义启动驱动内。
