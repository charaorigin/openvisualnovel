---
title: "SaveError"
description: "区分存档失败原因。"
---

# SaveError

[文档首页](../README.md) · [返回本章](README.md)

区分存档失败原因。

```text
new SaveError(code, detail: string)
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `code` | `string` | INVALID_SAVE 数据无效、SCENE_BUSY 不能保存、NOT_READY 尚未就绪、WRITE_FAILED 写入失败 |
| `detail` | `string` | 具体原因 |

## 返回值与行为

返回 Error 实例，按 code 分支处理。底层读取、档位参数等也可能抛出普通异常。

## 示例

```js
import { SaveError } from '@charaorigin/openvn-engine'

try { await engine.load(0) }
catch (error) {
  if (error instanceof SaveError) console.warn(error.code)
  else throw error
}
```
