---
title: "storage.getItem"
description: "读取一个存储键。"
---

# storage.getItem

[文档首页](../README.md) · [返回本章](README.md)

读取一个存储键。

```text
storage.getItem(key: string): Promise<unknown>
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `key` | `string` | 完整存储键 |

## 返回值与行为

键不存在时内存驱动返回 null，IndexedDB 返回 undefined。用空值合并提供默认值。

## 示例

```js
import { memoryStorage } from '@charaorigin/openvn-engine'

const storage = memoryStorage()
const volume = await storage.getItem('demo-volume') ?? 100
console.log(volume)
```

[memoryStorage](memoryStorage.md) 与 [indexedStorage](indexedStorage.md) 实现同一 StorageDriver 接口。
