---
title: "memoryStorage"
description: "Create isolated in-memory storage."
---

# memoryStorage

[Docs home](../README.md) · [Back to chapter](README.md)

Create isolated in-memory storage.

```text
memoryStorage(): StorageDriver
```

## Parameters

None.

## Return value and behavior

Each call creates a separate Map. getItem, setItem, removeItem and keys are asynchronous. Missing keys return null. Reloading clears data. Share one instance to share data between sessions.

## Example

```js
import { memoryStorage } from '@charaorigin/openvn-engine'

const storage = memoryStorage()
await storage.setItem('demo', { volume: 50 })
console.log(await storage.getItem('demo'))
await storage.removeItem('demo')
```
