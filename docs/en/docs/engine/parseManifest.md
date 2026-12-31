---
title: "parseManifest"
description: "Validate manifest structure and limits."
---

# parseManifest

[Docs home](../README.md) · [Back to chapter](README.md)

Validate manifest structure and limits.

```text
parseManifest(input: unknown, gameId: string, limits?: Partial<Limits>): Manifest
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `input` | `unknown` | Parsed JSON with schemaVersion 1, release and nonempty packs. base defaults to ./ and preload only supports all |
| `gameId` | `string` | Expected game ID. Optional in the manifest |
| `limits?` | `Partial<Limits>` | Pack, file and byte limits. Defaults per pack are 128 MiB compressed and 256 MiB unpacked. Total limits are 2 GiB unpacked, 50000 files and 4096 packs |

## Return value and behavior

Returns a normalized manifest. Each pack requires id, path, codec (raw or gzip), packedBytes, unpackedBytes, sha256 and files. Files have id, offset, size and mime. Out-of-bounds, overlapping or duplicate files and unsafe paths raise a non-retryable [BootError](BootError.md).

## Example

```js
import { parseManifest } from '@charaorigin/openvn-engine'

const data = await (await fetch('./content/manifest.json')).json()
const info = parseManifest(data, 'com.example.openvndemo', {
  packs: 128, files: 5000, packedBytes: 64 * 1024 ** 2,
  unpackedBytes: 128 * 1024 ** 2, totalBytes: 512 * 1024 ** 2
})
console.log(info.packs.map(p => p.path))
```
