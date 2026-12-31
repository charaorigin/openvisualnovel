---
title: "loadNode"
description: "恢复流程图节点进度。"
---

# loadNode

[文档首页](../README.md) · [返回本章](README.md)

恢复流程图节点进度。

```text
engine.loadNode(chart: string, node: string): Promise<void>
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `chart` | `string` | 流程图 ID |
| `node` | `string` | 节点 ID，避免拼接后与其他节点重名 |

## 返回值与行为

未解锁节点抛出代码为 INVALID_SAVE 的 SaveError。成功后恢复该节点记录的场景及舞台。

## 示例

```js
if ((await engine.unlockedNodes()).includes('line1-station')) {
  await engine.loadNode('line1', 'station')
}
```

使用已启动的 [engine](createEngine.md)。浏览器持久化见 [indexedStorage](indexedStorage.md)。
