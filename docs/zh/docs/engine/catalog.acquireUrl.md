---
title: "catalog.acquireUrl"
description: "为图片或媒体取得临时 URL。"
---

# catalog.acquireUrl

[文档首页](../README.md) · [返回本章](README.md)

为图片或媒体取得临时 URL。

```text
catalog.acquireUrl(id: string): UrlLease
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `id` | `string` | 相对于作品根目录的资源 ID，用 / 分隔 |

## 返回值与行为

返回 url 和 release()。同一资源可多次取得，每次都要独立释放。缺少文件会抛错，临时 URL 不应存档。

## 示例

```js
const catalog = engine.resources
if (!catalog) throw new Error('需要已挂载的资源目录')
const lease = catalog.acquireUrl('background/pier.webp')
try {
  const image = new Image()
  image.src = lease.url
  await image.decode()
  console.log(image.width)
} finally { lease.release() }
```

示例使用 [createBrowserResources](createBrowserResources.md) 启动后的 [engine](createEngine.md)。
