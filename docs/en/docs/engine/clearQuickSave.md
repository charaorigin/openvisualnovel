---
title: "clearQuickSave"
description: "Delete the quick save for this game."
---

# clearQuickSave

[Docs home](../README.md) · [Back to chapter](README.md)

Delete the quick save for this game.

```text
engine.clearQuickSave(): Promise<void>
```

## Parameters

None.

## Return value and behavior

Removes the quick save key and keeps regular saves, nodes and player settings. Ask the player to confirm first.

## Example

```js
if (window.confirm('Delete the quick save?')) await engine.clearQuickSave()
```

Use a booted [engine](createEngine.md). For browser persistence, see [indexedStorage](indexedStorage.md).
