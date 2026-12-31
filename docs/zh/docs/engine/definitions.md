---
title: "definitions"
description: "读取指令原始定义表。"
---

# definitions

[文档首页](../README.md) · [返回本章](README.md)

在不初始化剧情解析器的情况下读取指令定义。

```text
definitions: readonly { scriptString: string; scriptType: number; next: boolean }[]
```

## 参数

无。

## 返回值与行为

子路径 `/commands` 暴露的原始定义表，按只读数据使用。scriptString 是脚本名，scriptType 是数字编号，next 表示是否默认追加连读参数。完整核对逻辑见 [commands](commands.md)。

## 示例

```js
import { definitions } from '@charaorigin/openvn-engine/commands'

console.log(definitions.find(row => row.scriptString === 'choose'))
```
