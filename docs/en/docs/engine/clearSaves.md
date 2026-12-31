---
title: "clearSaves"
description: "Delete all regular saves for this game."
---

# clearSaves

[Docs home](../README.md) · [Back to chapter](README.md)

Delete all regular saves for this game.

```text
engine.clearSaves(): Promise<void>
```

## Parameters

None.

## Return value and behavior

Removes only numbered slots under the current gameKey. Keeps the quick save, flowchart and player data. This operation is irreversible.

## Example

```js
if (window.confirm('Delete all regular saves?')) await engine.clearSaves()
```

Use a booted [engine](createEngine.md). For browser persistence, see [indexedStorage](indexedStorage.md).
