---
title: "storage.setItem"
description: "Write a value."
---

# storage.setItem

[Docs home](../README.md) · [Back to chapter](README.md)

Write a value.

```text
storage.setItem(key: string, value: unknown): Promise<unknown>
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `key` | `string` | Full storage key |
| `value` | `unknown` | Value passed to the driver |

## Return value and behavior

Overwrites the same key. Memory storage keeps object references and IndexedDB uses structured cloning. Use [save](save.md) for game progress.

## Example

```js
import { memoryStorage } from '@charaorigin/openvn-engine'

const storage = memoryStorage()
await storage.setItem('demo-volume', 60)
console.log(await storage.getItem('demo-volume'))
```

[memoryStorage](memoryStorage.md) and [indexedStorage](indexedStorage.md) implement StorageDriver.
