---
title: "lease.release"
description: "Release an asset URL."
---

# lease.release

[Docs home](../README.md) · [Back to chapter](README.md)

Release an asset URL.

```text
lease.release(): void
```

## Parameters

None.

## Return value and behavior

Returned by [acquireUrl](catalog.acquireUrl.md). Each lease counts once. The URL is revoked after the last user releases it.

## Example

```js
const lease = catalog.acquireUrl('background/pier.webp')
const img = new Image()
try {
  img.src = lease.url
  await img.decode()
} finally { lease.release() }
```

Follow [createPackSource](createPackSource.md) to create source. Use the current startup task for task and the mounted asset catalog for catalog.
