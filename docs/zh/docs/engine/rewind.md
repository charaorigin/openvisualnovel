---
title: "rewind"
description: "回溯到一条对白。"
---

# rewind

[文档首页](../README.md) · [返回本章](README.md)

回溯到一条对白。

```text
engine.rewind(index: number): Promise<void>
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `index` | `number` | 当前 getBacklog() 数组的下标，从 0 开始 |

## 返回值与行为

成功后只保留该条及之前的回看记录。越界会拒绝。若界面倒排历史，请保留原始下标。

## 示例

```js
const history = engine.getBacklog()
if (history.length >= 2) await engine.rewind(history.length - 2)
```

使用已启动的 [engine](createEngine.md)。浏览器持久化见 [indexedStorage](indexedStorage.md)。
