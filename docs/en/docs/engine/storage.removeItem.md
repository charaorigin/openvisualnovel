---
title: "storage.removeItem"
description: "Remove a key."
---

# storage.removeItem

[Docs home](../README.md) · [Back to chapter](README.md)

Remove a key.

```text
storage.removeItem(key: string): Promise<void>
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `key` | `string` | Full key to delete |

## Return value and behavior

Deletion affects all sessions sharing this driver. This example uses a fresh memory store.

## Example

```js
import { memoryStorage } from '@charaorigin/openvn-engine'

const storage = memoryStorage()
await storage.setItem('demo-volume', 60)
await storage.removeItem('demo-volume')
console.log(await storage.keys())
```

[memoryStorage](memoryStorage.md) and [indexedStorage](indexedStorage.md) implement StorageDriver.
