---
title: "indexedPackCache"
description: "创建资源分包缓存。"
---

# indexedPackCache

[文档首页](../README.md) · [返回本章](README.md)

创建资源分包缓存。

```text
indexedPackCache(name?: string): PackCache
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `name?` | `string` | 数据库名，默认 openvn-resource-v1 |

## 返回值与行为

read(key) 返回 Blob 数组或 null，write(key, files, task) 原子写入已校验文件，activate(manifest, keys, task) 标记当前版本。交给资源提供者管理这些调用。

## 示例

```js
import { indexedPackCache } from '@charaorigin/openvn-engine/browser'

import { createBrowserResources } from '@charaorigin/openvn-engine/browser'
const source = createBrowserResources({
  gameId: 'org.example.station', manifestUrl: './content/manifest.json',
  cache: indexedPackCache('station-assets')
})
```
