---
title: "lease.release"
description: "归还资源 URL。"
---

# lease.release

[文档首页](../README.md) · [返回本章](README.md)

归还资源 URL。

```text
lease.release(): void
```

## 参数

无。

## 返回值与行为

由 [acquireUrl](catalog.acquireUrl.md) 返回。每份租约只计一次释放，最后一个使用者释放后撤销 URL。

## 示例

```js
const lease = catalog.acquireUrl('background/pier.webp')
const img = new Image()
try {
  img.src = lease.url
  await img.decode()
} finally { lease.release() }
```

参照 [createPackSource](createPackSource.md) 创建 source。task 为当前启动任务，catalog 为已挂载的资源目录。
