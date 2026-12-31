---
title: "loadNode"
description: "Restore progress from a flowchart node."
---

# loadNode

[Docs home](../README.md) · [Back to chapter](README.md)

Restore progress from a flowchart node.

```text
engine.loadNode(chart: string, node: string): Promise<void>
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `chart` | `string` | Flowchart ID |
| `node` | `string` | Node ID. Ensure combined IDs remain unique |

## Return value and behavior

Locked nodes throw SaveError with code INVALID_SAVE. Success restores the recorded scene and stage.

## Example

```js
if ((await engine.unlockedNodes()).includes('line1-station')) {
  await engine.loadNode('line1', 'station')
}
```

Use a booted [engine](createEngine.md). For browser persistence, see [indexedStorage](indexedStorage.md).
