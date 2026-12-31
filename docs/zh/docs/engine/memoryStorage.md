---
title: "memoryStorage"
description: "创建独立内存存储。"
---

# memoryStorage

[文档首页](../README.md) · [返回本章](README.md)

创建独立内存存储。

```text
memoryStorage(): StorageDriver
```

## 参数

无。

## 返回值与行为

每次创建独立的 Map。getItem、setItem、removeItem 和 keys 都异步返回。读取缺失键得 null，刷新页面会丢失数据。多个会话需复用同一实例才能共享。

## 示例

```js
import { memoryStorage } from '@charaorigin/openvn-engine'

const storage = memoryStorage()
await storage.setItem('demo', { volume: 50 })
console.log(await storage.getItem('demo'))
await storage.removeItem('demo')
```
