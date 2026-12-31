---
title: "storage.removeItem"
description: "移除指定键。"
---

# storage.removeItem

[文档首页](../README.md) · [返回本章](README.md)

移除指定键。

```text
storage.removeItem(key: string): Promise<void>
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `key` | `string` | 需要删除的完整存储键 |

## 返回值与行为

删除会影响共享该驱动的所有会话。下例只操作新建的内存实例。

## 示例

```js
import { memoryStorage } from '@charaorigin/openvn-engine'

const storage = memoryStorage()
await storage.setItem('demo-volume', 60)
await storage.removeItem('demo-volume')
console.log(await storage.keys())
```

[memoryStorage](memoryStorage.md) 与 [indexedStorage](indexedStorage.md) 实现同一 StorageDriver 接口。
