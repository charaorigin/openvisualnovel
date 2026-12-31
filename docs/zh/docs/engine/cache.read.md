---
title: "cache.read"
description: "按缓存键读取分包文件。"
---

# cache.read

[文档首页](../README.md) · [返回本章](README.md)

按缓存键读取分包文件。

```text
cache.read(key: string): Promise<ResourceBlob[] | null>
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `key` | `string` | 资源提供者生成的分包键 |

## 返回值与行为

返回按清单顺序排列的文件数组或 null。IndexedDB 驱动检查完成标识及文件类型。

## 示例

```js
const files = await cache.read(key)
console.log(files?.length ?? 0)
```

示例中的 cache 来自 [indexedPackCache](indexedPackCache.md)，各参数由 [createPackSource](createPackSource.md) 提供。
