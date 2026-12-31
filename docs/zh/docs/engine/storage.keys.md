---
title: "storage.keys"
description: "列出存储中的字符串键。"
---

# storage.keys

[文档首页](../README.md) · [返回本章](README.md)

列出存储中的字符串键。

```text
storage.keys(): Promise<string[]>
```

## 参数

无。

## 返回值与行为

包含同一存储中的其他作品数据。只需当前作品普通档位时用 [listSaves](listSaves.md)。

## 示例

```js
import { memoryStorage } from '@charaorigin/openvn-engine'

const storage = memoryStorage()
await storage.setItem('demo-volume', 60)
console.log((await storage.keys()).filter(key => key.startsWith('demo-')))
```

[memoryStorage](memoryStorage.md) 与 [indexedStorage](indexedStorage.md) 实现同一 StorageDriver 接口。
