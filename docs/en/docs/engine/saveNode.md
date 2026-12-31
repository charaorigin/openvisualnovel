---
title: "saveNode"
description: "Unlock a flowchart node and save progress."
---

# saveNode

[Docs home](../README.md) · [Back to chapter](README.md)

Unlock a flowchart node and save progress.

```text
engine.saveNode(chart: string, node: string): Promise<void>
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `chart` | `string` | Flowchart ID |
| `node` | `string` | Node ID. Ensure combined IDs remain unique |

## Return value and behavior

Saves a checkpoint without a thumbnail and adds `chart-node` to the unlocked list. Use flowchart in createEngine to save automatically on the first dialogue in each scene.

## Example

```js
await engine.saveNode('line1', 'station')
console.log(await engine.unlockedNodes())
```

Use a booted [engine](createEngine.md). For browser persistence, see [indexedStorage](indexedStorage.md).
