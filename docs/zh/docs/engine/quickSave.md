---
title: "quickSave"
description: "覆盖独立的快速存档。"
---

# quickSave

[文档首页](../README.md) · [返回本章](README.md)

覆盖独立的快速存档。

```text
engine.quickSave(): Promise<void>
```

## 参数

无。

## 返回值与行为

保存条件同 [save](save.md)。快存只有一份，不请求缩略图。

## 示例

```js
await engine.quickSave()
engine.advance()
await engine.quickLoad()
```

使用已启动的 [engine](createEngine.md)。浏览器持久化见 [indexedStorage](indexedStorage.md)。
