---
title: "createBrowserResources"
description: "从浏览器加载并校验资源包。"
---

# createBrowserResources

[文档首页](../README.md) · [返回本章](README.md)

从浏览器加载并校验资源包。

```text
createBrowserResources(options: BrowserOptions): ResourceProvider
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `gameId` | `string` | 作品 ID，须与清单声明一致 |
| `manifestUrl` | `string` | 清单地址，相对路径以 document.baseURI 解析 |
| `timeoutMs?` | `number` | 读取超时，默认 30000 毫秒 |
| `cache?` | `PackCache` | 默认 indexedPackCache() |
| `concurrency?` | `number` | 同时下载数，整数 1 至 8，默认 2 |
| `retries?` | `number` | 下载重试次数，整数，默认 1，限制在 0 至 3 |
| `limits?` | `Partial<Limits>` | 限制包和文件数量、字节数，见 [parseManifest](parseManifest.md) |

## 返回值与行为

把返回值传给 engine 的 source。公网使用 HTTPS，本机回环允许 HTTP。gzip 需要 DecompressionStream。跨域时清单和包都应允许读取。

## 示例

```js
import { createBrowserResources } from '@charaorigin/openvn-engine/browser'

import { createEngine } from '@charaorigin/openvn-engine'
const source = createBrowserResources({
  gameId: 'com.example.openvndemo', manifestUrl: './content/manifest.json'
})
const engine = createEngine({ source })
await engine.boot()
console.log(engine.resources.has('scene/start.txt'))
await engine.dispose()
```
