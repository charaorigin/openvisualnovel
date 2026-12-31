---
title: "storage.getItem"
description: "Read a storage key."
---

# storage.getItem

[Docs home](../README.md) · [Back to chapter](README.md)

Read a storage key.

```text
storage.getItem(key: string): Promise<unknown>
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `key` | `string` | Full storage key |

## Return value and behavior

Missing keys yield null in memory and undefined in IndexedDB. Use nullish coalescing for defaults.

## Example

```js
import { memoryStorage } from '@charaorigin/openvn-engine'

const storage = memoryStorage()
const volume = await storage.getItem('demo-volume') ?? 100
console.log(volume)
```

[memoryStorage](memoryStorage.md) and [indexedStorage](indexedStorage.md) implement StorageDriver.
