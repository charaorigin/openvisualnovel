---
title: "start"
description: "从标题进入第一段剧情。"
---

# start

[文档首页](../README.md) · [返回本章](README.md)

从标题进入第一段剧情。

```text
engine.start(): Promise<void>
```

## 参数

无。

## 返回值与行为

要求启动状态为 `ready`，否则拒绝。首次运行到停顿点并等待场景切换及后台写入。重复调用不会从头开始。

## 示例

```js
await engine.boot()
await engine.start()
console.log(engine.getSnapshot().phase)
```

示例中的 `engine` 由 [createEngine](createEngine.md) 创建。
