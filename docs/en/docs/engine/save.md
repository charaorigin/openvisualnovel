---
title: "save"
description: "Save progress to a regular slot."
---

# save

[Docs home](../README.md) · [Back to chapter](README.md)

Save progress to a regular slot.

```text
engine.save(slot: number): Promise<void>
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `slot` | `number` | Zero-based nonnegative safe integer |

## Return value and behavior

Overwrites the same slot. Requires a started game with no scene transfer or story error. Includes the stage, scene stack, pending requests and backlog. Attempts to capture an image if thumbnail is configured.

## Example

```js
await engine.save(0)
console.log(await engine.listSaves())
```

Use a booted [engine](createEngine.md). For browser persistence, see [indexedStorage](indexedStorage.md).
