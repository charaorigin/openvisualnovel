---
title: "dispose"
description: "结束会话并释放资源。"
---

# dispose

[文档首页](../README.md) · [返回本章](README.md)

结束会话并释放资源。

```text
engine.dispose(): Promise<void>
```

## 参数

无。

## 返回值与行为

清理监听器、定时器、驱动与目录，等待已排队写入。可重复调用。重新开始需新建引擎。

## 示例

```js
try {
  await engine.boot()
  await engine.start()
  console.log(engine.getSnapshot().sceneId)
} finally { await engine.dispose() }
```

示例中的 `engine` 由 [createEngine](createEngine.md) 创建。
