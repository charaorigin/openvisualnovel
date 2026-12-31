---
title: "createPackSource"
description: "为自定义下载和缓存驱动创建资源提供者。"
---

# createPackSource

[文档首页](../README.md) · [返回本章](README.md)

为自定义下载和缓存驱动创建资源提供者。

```text
createPackSource(drivers: PackDrivers): ResourceProvider
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `gameId` | `string` | 匹配清单作品 ID |
| `manifest` | `(task)=>Promise<{data,url}>` | 返回已解析的清单及最终地址 |
| `download` | `(url,base,pack,task,progress)=>Promise<ResourceBlob>` | 下载分包，progress(bytes) 上报本次尝试累计值 |
| `digest` | `(blob)=>Promise<string>` | 返回 SHA-256 十六进制摘要 |
| `unpack` | `(blob,pack,task,progress)=>Promise<ResourceBlob>` | 解 gzip，按字节报告进度 |
| `cache` | `PackCache` | 实现 read、write、activate |
| `urls` | `UrlDriver` | 实现 create(blob) 与 revoke(url) |
| `backoff?` | `(task,attempt)=>Promise<void>` | 重试前等待 |
| `concurrency?` | `number` | 同时下载数，整数 1 至 8，默认 2 |
| `retries?` | `number` | 下载重试次数，整数，默认 1，限制在 0 至 3 |
| `limits?` | `Partial<Limits>` | 限制包和文件数量、字节数，见 [parseManifest](parseManifest.md) |

## 返回值与行为

调用 mount(task) 后读取清单，检查缓存，下载并校验缺失包，解压后挂载。由 [boot](boot.md) 创建 task。驱动在异步边界调用 task.assertCurrent()，用 task.onCancel(callback) 释放资源。

## 示例

```ts
import { createPackSource } from '@charaorigin/openvn-engine'

import { createEngine, type PackDrivers } from '@charaorigin/openvn-engine'

export function makePlayer(drivers: PackDrivers) {
  const source = createPackSource({ ...drivers, concurrency: 1, retries: 2 })
  return createEngine({ source })
}
```
