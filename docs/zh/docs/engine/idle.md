---
title: "idle"
description: "等待连续场景切换和后台存储写入。"
---

# idle

[文档首页](../README.md) · [返回本章](README.md)

等待连续场景切换和后台存储写入。

```text
engine.idle(): Promise<void>
```

## 参数

无。

## 返回值与行为

适合在自动化测试中同步状态。不会等玩家输入、动画计时器或自动播放结束，显式 save 操作需单独 await。

## 示例

```js
engine.advance()
await engine.idle()
console.log(engine.getSnapshot().busy)
```

示例中的 `engine` 由 [createEngine](createEngine.md) 创建。
