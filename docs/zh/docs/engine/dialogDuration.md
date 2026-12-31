---
title: "dialogDuration"
description: "计算逐字显示所需毫秒数。"
---

# dialogDuration

[文档首页](../README.md) · [返回本章](README.md)

计算逐字显示所需毫秒数。

```text
dialogDuration(text: string, delay: number): number
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `text` | `string` | 当前新增对白段 |
| `delay` | `number` | 每个 Unicode 码点的毫秒数 |

## 返回值与行为

按 Array.from(text).length 计算，负延时按 0 处理。组合字符可能含多个码点，标记本身也计数。

## 示例

```js
import { dialogDuration } from '@charaorigin/openvn-engine'

console.log(dialogDuration('出发🚂', 30)) // 90
```
