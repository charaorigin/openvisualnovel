---
title: "storage.keys"
description: "List string keys in storage."
---

# storage.keys

[Docs home](../README.md) · [Back to chapter](README.md)

List string keys in storage.

```text
storage.keys(): Promise<string[]>
```

## Parameters

None.

## Return value and behavior

Includes other games using this store. Use [listSaves](listSaves.md) for regular slots in the current game.

## Example

```js
import { memoryStorage } from '@charaorigin/openvn-engine'

const storage = memoryStorage()
await storage.setItem('demo-volume', 60)
console.log((await storage.keys()).filter(key => key.startsWith('demo-')))
```

[memoryStorage](memoryStorage.md) and [indexedStorage](indexedStorage.md) implement StorageDriver.
