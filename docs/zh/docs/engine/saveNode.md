---
title: "saveNode"
description: "解锁流程图节点并保存进度。"
---

# saveNode

[文档首页](../README.md) · [返回本章](README.md)

解锁流程图节点并保存进度。

```text
engine.saveNode(chart: string, node: string): Promise<void>
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `chart` | `string` | 流程图 ID |
| `node` | `string` | 节点 ID，避免拼接后与其他节点重名 |

## 返回值与行为

保存无缩略图的检查点并将 `chart-node` 加入解锁列表。可用 createEngine 的 flowchart 按场景首次对白自动保存。

## 示例

```js
await engine.saveNode('line1', 'station')
console.log(await engine.unlockedNodes())
```

使用已启动的 [engine](createEngine.md)。浏览器持久化见 [indexedStorage](indexedStorage.md)。
