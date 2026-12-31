---
title: "bootState.getSnapshot"
description: "读取启动进度。"
---

# bootState.getSnapshot

[文档首页](../README.md) · [返回本章](README.md)

读取启动进度。

```text
engine.bootState.getSnapshot(): BootState
```

## 参数

无。

## 返回值与行为

包含 `phase`、`completed`，可含 `total`、`unit`（bytes、files 或 packs）、`taskId`、`packId`。失败时 `error` 有 at、message、retryable。不同阶段计量单位可能变化。

## 示例

```js
const { phase, completed, total, unit } = engine.bootState.getSnapshot()
console.log(phase, total ? completed / total : completed, unit)
```

示例中的 `engine` 由 [createEngine](createEngine.md) 创建。
