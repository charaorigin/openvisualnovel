---
title: "indexedStorage"
description: "Store saves and options in IndexedDB."
---

# indexedStorage

[Docs home](../README.md) · [Back to chapter](README.md)

Store saves and options in IndexedDB.

```text
indexedStorage(name?: string, table?: string): StorageDriver
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `name?` | `string` | Database name, default localforage |
| `table?` | `string` | Object store name, default keyvaluepairs |

## Return value and behavior

Use as storage in [createEngine](createEngine.md). Browsers isolate data by origin. Keep database, store and game keys unchanged during upgrades.

## Example

```js
import { indexedStorage } from '@charaorigin/openvn-engine/browser'

const storage = indexedStorage()
console.log(await storage.keys())
```
