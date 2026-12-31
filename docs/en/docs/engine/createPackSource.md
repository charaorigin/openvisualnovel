---
title: "createPackSource"
description: "Create a resource provider with custom download and cache drivers."
---

# createPackSource

[Docs home](../README.md) · [Back to chapter](README.md)

Create a resource provider with custom download and cache drivers.

```text
createPackSource(drivers: PackDrivers): ResourceProvider
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `gameId` | `string` | Match the manifest game ID |
| `manifest` | `(task)=>Promise<{data,url}>` | Return the parsed manifest and final URL |
| `download` | `(url,base,pack,task,progress)=>Promise<ResourceBlob>` | Download a pack. Report cumulative bytes for this attempt via progress(bytes) |
| `digest` | `(blob)=>Promise<string>` | Return a hexadecimal SHA-256 digest |
| `unpack` | `(blob,pack,task,progress)=>Promise<ResourceBlob>` | Decompress gzip and report progress in bytes |
| `cache` | `PackCache` | Implement read, write and activate |
| `urls` | `UrlDriver` | Implement create(blob) and revoke(url) |
| `backoff?` | `(task,attempt)=>Promise<void>` | Wait before retrying |
| `concurrency?` | `number` | Concurrent downloads, integer from 1 to 8, default 2 |
| `retries?` | `number` | Download retries, integer from 0 to 3, default 1 |
| `limits?` | `Partial<Limits>` | Pack, file and byte limits. See [parseManifest](parseManifest.md) |

## Return value and behavior

mount(task) reads the manifest, checks the cache, downloads and verifies missing packs and mounts them after decompression. [boot](boot.md) creates task. Drivers call task.assertCurrent() at async boundaries and use task.onCancel(callback) to release resources.

## Example

```ts
import { createPackSource } from '@charaorigin/openvn-engine'

import { createEngine, type PackDrivers } from '@charaorigin/openvn-engine'

export function makePlayer(drivers: PackDrivers) {
  const source = createPackSource({ ...drivers, concurrency: 1, retries: 2 })
  return createEngine({ source })
}
```
