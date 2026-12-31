---
title: "getBacklog"
description: "取得最近的对白检查点。"
---

# getBacklog

[文档首页](../README.md) · [返回本章](README.md)

取得最近的对白检查点。

```text
engine.getBacklog(): readonly Checkpoint[]
```

## 参数

无。

## 返回值与行为

按时间从早到晚排列，最多 200 条。每条含 sceneData 和 nowStageState。带 -notend 的对白不单独记录。返回冻结副本。

## 示例

```js
const lines = engine.getBacklog().map(({ nowStageState: s }) => ({
  speaker: s.showName, text: s.showText
}))
console.table(lines)
```

使用已启动的 [engine](createEngine.md)。浏览器持久化见 [indexedStorage](indexedStorage.md)。
