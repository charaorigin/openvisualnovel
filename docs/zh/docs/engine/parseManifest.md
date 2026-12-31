---
title: "parseManifest"
description: "验证资源清单结构和上限。"
---

# parseManifest

[文档首页](../README.md) · [返回本章](README.md)

验证资源清单结构和上限。

```text
parseManifest(input: unknown, gameId: string, limits?: Partial<Limits>): Manifest
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `input` | `unknown` | 已解析的 JSON 对象。schemaVersion 为 1，含 release 和非空 packs，base 默认 ./，preload 只支持 all |
| `gameId` | `string` | 期望的作品 ID，清单可省略此字段 |
| `limits?` | `Partial<Limits>` | 限制包和文件数量、字节数，默认每包压缩 128 MiB、解包 256 MiB、总解包 2 GiB、50000 文件、4096 包 |

## 返回值与行为

返回规范化清单。每包需 id、path、codec（raw 或 gzip）、packedBytes、unpackedBytes、sha256 与 files。文件项含 id、offset、size、mime。拒绝越界、重叠、重复文件及不安全路径。校验失败抛出不可重试的 [BootError](BootError.md)。

## 示例

```js
import { parseManifest } from '@charaorigin/openvn-engine'

const data = await (await fetch('./content/manifest.json')).json()
const info = parseManifest(data, 'com.example.openvndemo', {
  packs: 128, files: 5000, packedBytes: 64 * 1024 ** 2,
  unpackedBytes: 128 * 1024 ** 2, totalBytes: 512 * 1024 ** 2
})
console.log(info.packs.map(p => p.path))
```
