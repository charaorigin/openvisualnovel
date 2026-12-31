---
title: "indexedPackCache"
description: "Create an asset pack cache."
---

# indexedPackCache

[Docs home](../README.md) · [Back to chapter](README.md)

Create an asset pack cache.

```text
indexedPackCache(name?: string): PackCache
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `name?` | `string` | Database name, default openvn-resource-v1 |

## Return value and behavior

read(key) returns a Blob array or null. write(key, files, task) atomically stores verified files. activate(manifest, keys, task) marks the current release. Let the resource provider manage these calls.

## Example

```js
import { indexedPackCache } from '@charaorigin/openvn-engine/browser'

import { createBrowserResources } from '@charaorigin/openvn-engine/browser'
const source = createBrowserResources({
  gameId: 'org.example.station', manifestUrl: './content/manifest.json',
  cache: indexedPackCache('station-assets')
})
```
