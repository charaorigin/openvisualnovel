---
title: "quickLoad"
description: "Restore the latest quick save."
---

# quickLoad

[Docs home](../README.md) · [Back to chapter](README.md)

Restore the latest quick save.

```text
engine.quickLoad(): Promise<void>
```

## Parameters

None.

## Return value and behavior

Rejects missing or invalid quick saves. On success, read fresh request IDs from the snapshot.

## Example

```js
try { await engine.quickLoad() }
catch (error) { console.warn('Quick load failed', error) }
```

Use a booted [engine](createEngine.md). For browser persistence, see [indexedStorage](indexedStorage.md).
