---
title: "cache.write"
description: "Store a verified pack."
---

# cache.write

[Docs home](../README.md) · [Back to chapter](README.md)

Store a verified pack.

```text
cache.write(key, files, task): Promise<void>
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `key` | `string` | Pack key |
| `files` | `ResourceBlob[]` | Files split in manifest order. The browser driver uses Blob |
| `task` | `BootTask` | Current startup task |

## Return value and behavior

Writes the files and completion flag for each pack. Let the resource provider call this method so that only complete, verified packs enter the cache.

## Example

```js
const instrumented = {
  ...cache,
  async write(key, files, task) {
    await cache.write(key, files, task)
    console.log('Cached file count', files.length)
  }
}
```

Create the cache with [indexedPackCache](indexedPackCache.md). [createPackSource](createPackSource.md) supplies the arguments.
