---
title: "bootState.cancel"
description: "中止正在运行的启动任务。"
---

# bootState.cancel

[文档首页](../README.md) · [返回本章](README.md)

中止正在运行的启动任务。

```text
engine.bootState.cancel(): void
```

## 参数

无。

## 返回值与行为

触发取消回调并进入 `cancelled`，没有活动任务时忽略。允许调用 [retry](bootState.retry.md)。

## 示例

```js
const pending = engine.boot()
engine.bootState.cancel()
await pending
```

示例中的 `engine` 由 [createEngine](createEngine.md) 创建。
