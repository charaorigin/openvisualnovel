---
title: "load"
description: "Load a regular save."
---

# load

[Docs home](../README.md) · [Back to chapter](README.md)

Load a regular save.

```text
engine.load(slot: number): Promise<void>
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `slot` | `number` | Zero-based nonnegative safe integer |

## Return value and behavior

Restores progress after preparing the scene and validating the snapshot. Stops autoplay and fast-forward. Only the latest overlapping request applies. Empty or corrupt slots can raise [SaveError](SaveError.md).

## Example

```js
const [first] = await engine.listSaves()
if (first) await engine.load(first.slot)
```

Use a booted [engine](createEngine.md). For browser persistence, see [indexedStorage](indexedStorage.md).
