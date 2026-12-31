---
title: "quickSave"
description: "Overwrite the separate quick save."
---

# quickSave

[Docs home](../README.md) · [Back to chapter](README.md)

Overwrite the separate quick save.

```text
engine.quickSave(): Promise<void>
```

## Parameters

None.

## Return value and behavior

Same conditions as [save](save.md). Only one quick save exists and it has no thumbnail.

## Example

```js
await engine.quickSave()
engine.advance()
await engine.quickLoad()
```

Use a booted [engine](createEngine.md). For browser persistence, see [indexedStorage](indexedStorage.md).
