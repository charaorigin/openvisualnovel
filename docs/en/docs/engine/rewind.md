---
title: "rewind"
description: "Rewind to a line of dialogue."
---

# rewind

[Docs home](../README.md) · [Back to chapter](README.md)

Rewind to a line of dialogue.

```text
engine.rewind(index: number): Promise<void>
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `index` | `number` | Zero-based index in the current getBacklog() array |

## Return value and behavior

Keeps entries up to and including the target. Rejects invalid indices. Preserve original indices when displaying history in reverse.

## Example

```js
const history = engine.getBacklog()
if (history.length >= 2) await engine.rewind(history.length - 2)
```

Use a booted [engine](createEngine.md). For browser persistence, see [indexedStorage](indexedStorage.md).
