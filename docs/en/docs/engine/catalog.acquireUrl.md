---
title: "catalog.acquireUrl"
description: "Get a temporary URL for an image or media file."
---

# catalog.acquireUrl

[Docs home](../README.md) · [Back to chapter](README.md)

Get a temporary URL for an image or media file.

```text
catalog.acquireUrl(id: string): UrlLease
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `id` | `string` | Asset ID relative to the game root, with / separators |

## Return value and behavior

Returns url and release(). Release each lease separately, even for the same asset. Missing files throw. Keep temporary URLs out of saves.

## Example

```js
const catalog = engine.resources
if (!catalog) throw new Error('Requires a mounted asset catalog')
const lease = catalog.acquireUrl('background/pier.webp')
try {
  const image = new Image()
  image.src = lease.url
  await image.decode()
  console.log(image.width)
} finally { lease.release() }
```

This example uses an [engine](createEngine.md) booted with [createBrowserResources](createBrowserResources.md).
