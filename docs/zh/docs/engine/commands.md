---
title: "commands"
description: "查询引擎指令表和默认推进方式。"
---

# commands

[文档首页](../README.md) · [返回本章](README.md)

查询引擎指令表和默认推进方式。

```text
commands: readonly { scriptType: number; scriptString: string; next: boolean }[]
```

## 参数

无。

## 返回值与行为

只读数组。scriptType 对应存档使用的编号，scriptString 是命令名，next 表示默认追加 -next。子路径 `/commands` 单独导出 definitions。详见[脚本索引](../script/README.md)。

## 示例

```js
import { commands } from '@charaorigin/openvn-engine'

console.table(commands.filter(row => row.next))
```
