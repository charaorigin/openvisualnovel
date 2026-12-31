---
title: "bootState.retry"
description: "重新执行已取消或可重试的启动任务。"
---

# bootState.retry

[文档首页](../README.md) · [返回本章](README.md)

重新执行已取消或可重试的启动任务。

```text
engine.bootState.retry(): Promise<void>
```

## 参数

无。

## 返回值与行为

只在取消或 `error.retryable` 为真时建立新任务。其余情况复用原 Promise 或直接完成。已进入剧情的场景读取失败请用 [retryScene](retryScene.md)。

## 示例

```js
const state = engine.bootState.getSnapshot()
if (state.phase === 'cancelled' || state.error?.retryable) {
  await engine.bootState.retry()
}
```

示例中的 `engine` 由 [createEngine](createEngine.md) 创建。
