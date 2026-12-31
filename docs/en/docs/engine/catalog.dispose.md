---
title: "catalog.dispose"
description: "Release a manually mounted catalog."
---

# catalog.dispose

[Docs home](../README.md) · [Back to chapter](README.md)

Release a manually mounted catalog.

```text
catalog.dispose(): void
```

## Parameters

None.

## Return value and behavior

Releases outstanding URLs and clears the asset index. Clean up manually mounted catalogs yourself. For engine-managed catalogs, engine.dispose() handles cleanup.

## Example

```js
const mounted = await source.mount(task)
try { console.log(mounted.has('config.txt')) }
finally { mounted.dispose() }
```

Follow [createPackSource](createPackSource.md) to create source. Use the current startup task for task and the mounted asset catalog for catalog.
