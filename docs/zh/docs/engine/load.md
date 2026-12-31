---
title: "load"
description: "读取普通存档。"
---

# load

[文档首页](../README.md) · [返回本章](README.md)

读取普通存档。

```text
engine.load(slot: number): Promise<void>
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `slot` | `number` | 从 0 开始的非负安全整数 |

## 返回值与行为

准备场景并验证快照后恢复进度，同时停止自动和快进。连续发起恢复只应用最新一次。空档或损坏档可触发 [SaveError](SaveError.md)。

## 示例

```js
const [first] = await engine.listSaves()
if (first) await engine.load(first.slot)
```

使用已启动的 [engine](createEngine.md)。浏览器持久化见 [indexedStorage](indexedStorage.md)。
