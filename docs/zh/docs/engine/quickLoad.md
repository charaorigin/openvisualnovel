---
title: "quickLoad"
description: "恢复最近一次快存。"
---

# quickLoad

[文档首页](../README.md) · [返回本章](README.md)

恢复最近一次快存。

```text
engine.quickLoad(): Promise<void>
```

## 参数

无。

## 返回值与行为

快存缺失或无效时拒绝。成功后重新读取快照中的请求 ID。

## 示例

```js
try { await engine.quickLoad() }
catch (error) { console.warn('快读失败', error) }
```

使用已启动的 [engine](createEngine.md)。浏览器持久化见 [indexedStorage](indexedStorage.md)。
