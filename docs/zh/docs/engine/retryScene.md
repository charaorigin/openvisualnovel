---
title: "retryScene"
description: "重试最近失败的场景读取。"
---

# retryScene

[文档首页](../README.md) · [返回本章](README.md)

重试最近失败的场景读取。

```text
engine.retryScene(): Promise<void>
```

## 参数

无。

## 返回值与行为

重放上次场景传输并等待切换结束。没有待重试请求时直接完成。读取再次失败会写入快照 error，脚本执行错误需修正剧本。

## 示例

```js
await engine.retryScene()
if (engine.getSnapshot().error) console.warn(engine.getSnapshot().error)
```

示例中的 `engine` 由 [createEngine](createEngine.md) 创建。
