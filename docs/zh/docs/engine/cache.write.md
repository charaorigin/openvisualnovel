---
title: "cache.write"
description: "保存校验完成的分包文件。"
---

# cache.write

[文档首页](../README.md) · [返回本章](README.md)

保存校验完成的分包文件。

```text
cache.write(key, files, task): Promise<void>
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `key` | `string` | 分包键 |
| `files` | `ResourceBlob[]` | 按清单顺序切分的文件，浏览器驱动使用 Blob |
| `task` | `BootTask` | 当前启动任务 |

## 返回值与行为

写入每个包的文件与完成标识。交给资源提供者调用，避免绕过校验写入不完整的包。

## 示例

```js
const instrumented = {
  ...cache,
  async write(key, files, task) {
    await cache.write(key, files, task)
    console.log('已缓存文件数', files.length)
  }
}
```

示例中的 cache 来自 [indexedPackCache](indexedPackCache.md)，各参数由 [createPackSource](createPackSource.md) 提供。
