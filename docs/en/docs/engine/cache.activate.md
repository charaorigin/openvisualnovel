---
title: "cache.activate"
description: "Record the current asset release."
---

# cache.activate

[Docs home](../README.md) · [Back to chapter](README.md)

Record the current asset release.

```text
cache.activate(manifest, keys, task): Promise<void>
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `manifest` | `Manifest` | Normalized manifest |
| `keys` | `string[]` | Cache keys for all packs in the manifest |
| `task` | `BootTask` | Current startup task |

## Return value and behavior

Writes release and keys by gameId. Called by MountedCatalog.activate().

## Example

```js
const instrumented = {
  ...cache,
  async activate(manifest, keys, task) {
    await cache.activate(manifest, keys, task)
    console.log(manifest.release)
  }
}
```

Create the cache with [indexedPackCache](indexedPackCache.md). [createPackSource](createPackSource.md) supplies the arguments.
