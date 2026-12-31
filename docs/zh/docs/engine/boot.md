---
title: "boot"
description: "读取配置、玩家数据和入口场景。"
---

# boot

[文档首页](../README.md) · [返回本章](README.md)

读取配置、玩家数据和入口场景。

```text
engine.boot(): Promise<void>
```

## 参数

无。

## 返回值与行为

成功后启动状态为 `ready`，游戏阶段为 `title`。并发调用复用启动任务。失败时 Promise 拒绝，检查 [bootState.getSnapshot](bootState.getSnapshot.md)。取消也会让等待结束，所以开始前检查阶段。

## 示例

```js
await engine.boot()
if (engine.bootState.getSnapshot().phase === 'ready') await engine.start()
```

示例中的 `engine` 由 [createEngine](createEngine.md) 创建。
