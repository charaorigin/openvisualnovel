---
title: "createBrowserResources"
description: "Load and verify asset packs in the browser."
---

# createBrowserResources

[Docs home](../README.md) · [Back to chapter](README.md)

Load and verify asset packs in the browser.

```text
createBrowserResources(options: BrowserOptions): ResourceProvider
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `gameId` | `string` | Game ID matching the manifest |
| `manifestUrl` | `string` | Manifest URL. Relative paths resolve against document.baseURI |
| `timeoutMs?` | `number` | Read timeout in milliseconds, default 30000 |
| `cache?` | `PackCache` | Defaults to indexedPackCache() |
| `concurrency?` | `number` | Concurrent downloads, integer from 1 to 8, default 2 |
| `retries?` | `number` | Download retries, integer from 0 to 3, default 1 |
| `limits?` | `Partial<Limits>` | Pack, file and byte limits. See [parseManifest](parseManifest.md) |

## Return value and behavior

Pass the result as the engine source. Use HTTPS on public networks. Loopback allows HTTP. gzip requires DecompressionStream. Allow cross-origin reads for both manifest and packs when hosting separately.

## Example

```js
import { createBrowserResources } from '@charaorigin/openvn-engine/browser'

import { createEngine } from '@charaorigin/openvn-engine'
const source = createBrowserResources({
  gameId: 'com.example.openvndemo', manifestUrl: './content/manifest.json'
})
const engine = createEngine({ source })
await engine.boot()
console.log(engine.resources.has('scene/start.txt'))
await engine.dispose()
```
