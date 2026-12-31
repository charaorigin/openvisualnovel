---
title: "unlockedNodes"
description: "列出已解锁节点。"
---

# unlockedNodes

[文档首页](../README.md) · [返回本章](README.md)

列出已解锁节点。

```text
engine.unlockedNodes(): Promise<string[]>
```

## 参数

无。

## 返回值与行为

每项是 chart 与 node 用短横线连接的字符串。无记录时返回空数组。

## 示例

```js
const unlocked = new Set(await engine.unlockedNodes())
console.log(unlocked.has('line1-station'))
```

使用已启动的 [engine](createEngine.md)。浏览器持久化见 [indexedStorage](indexedStorage.md)。
