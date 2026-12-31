---
title: "updateOptions"
description: "Merge and persist player options."
---

# updateOptions

[Docs home](../README.md) · [Back to chapter](README.md)

Merge and persist player options.

```text
engine.updateOptions(values: Record<string, unknown>): Promise<void>
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `values` | `Record<string,unknown>` | JSON-serializable values merged by top-level key |

## Return value and behavior

After a successful write, updates optionData and calls onOptionsChanged. The host interprets options. The template recognizes volume and fontSize.

## Example

```js
await engine.updateOptions({ volume: 65, fontSize: 110 })
console.log(engine.getPlayerData().optionData)
```

Use a booted [engine](createEngine.md). For browser persistence, see [indexedStorage](indexedStorage.md).
