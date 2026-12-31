---
title: "getBacklog"
description: "Get recent dialogue checkpoints."
---

# getBacklog

[Docs home](../README.md) · [Back to chapter](README.md)

Get recent dialogue checkpoints.

```text
engine.getBacklog(): readonly Checkpoint[]
```

## Parameters

None.

## Return value and behavior

Returns a frozen copy of up to 200 entries, oldest first. Each includes sceneData and nowStageState. Lines with -notend have no separate entry.

## Example

```js
const lines = engine.getBacklog().map(({ nowStageState: s }) => ({
  speaker: s.showName, text: s.showText
}))
console.table(lines)
```

Use a booted [engine](createEngine.md). For browser persistence, see [indexedStorage](indexedStorage.md).
