---
title: "listSaves"
description: "列出普通存档摘要。"
---

# listSaves

[文档首页](../README.md) · [返回本章](README.md)

列出普通存档摘要。

```text
engine.listSaves(): Promise<SaveSummary[]>
```

## 参数

无。

## 返回值与行为

按 slot 升序排列，每条含 slot、sceneId、text、saveTime（ISO 时间）和 previewImage（可能为空串）。快存和节点不在列表内。

## 示例

```js
const saves = await engine.listSaves()
const latest = saves.sort((a, b) => b.saveTime.localeCompare(a.saveTime))[0]
console.log(latest?.text)
```

使用已启动的 [engine](createEngine.md)。浏览器持久化见 [indexedStorage](indexedStorage.md)。
