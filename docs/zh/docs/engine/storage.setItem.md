---
title: "storage.setItem"
description: "写入键值。"
---

# storage.setItem

[文档首页](../README.md) · [返回本章](README.md)

写入键值。

```text
storage.setItem(key: string, value: unknown): Promise<unknown>
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `key` | `string` | 完整存储键 |
| `value` | `unknown` | 传给驱动的值 |

## 返回值与行为

同名值被覆盖。内存驱动保留对象引用，IndexedDB 使用结构化克隆。引擎进度请通过 [save](save.md) 写入。

## 示例

```js
import { memoryStorage } from '@charaorigin/openvn-engine'

const storage = memoryStorage()
await storage.setItem('demo-volume', 60)
console.log(await storage.getItem('demo-volume'))
```

[memoryStorage](memoryStorage.md) 与 [indexedStorage](indexedStorage.md) 实现同一 StorageDriver 接口。
