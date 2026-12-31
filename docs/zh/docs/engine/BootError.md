---
title: "BootError"
description: "表示启动阶段的异常。"
---

# BootError

[文档首页](../README.md) · [返回本章](README.md)

表示启动阶段的异常。

```text
new BootError(phase: Phase, message: string, packId?: string, retryable?: boolean)
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `phase` | `Phase` | 失败阶段，如 manifest、download、unpack |
| `message` | `string` | 错误详情 |
| `packId?` | `string` | 涉及的包 ID |
| `retryable?` | `boolean` | 默认 true，格式错误通常设 false |

## 返回值与行为

返回 Error 实例。启动控制器将阶段写为 error.at，把包 ID 放在启动快照顶层。

## 示例

```js
import { BootError } from '@charaorigin/openvn-engine'

const failure = new BootError('manifest', '缺少版本号', undefined, false)
console.log(failure.phase, failure.retryable)
```
