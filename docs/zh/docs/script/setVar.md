---
title: "setVar · 设置变量与作用域"
description: "设置变量与作用域。"
---

# setVar · 设置变量与作用域

[文档首页](../README.md) · [返回本章](README.md)

默认写入当前进度的 GameVar。读取同名变量时优先局部，其次游戏变量，最后全局。字符串可用双引号避免被当作变量名。random() 返回小数，random(n) 取 0 至 n 的整数，random(a,b) 包含两端。

## 写法

```text
setVar:变量名=表达式 -local;
setVar:变量名=表达式 -global;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `变量名` | `string` | 等号左侧，建议用英文字母、下划线及数字 |
| `表达式` | `scalar` | 字符串、数值、布尔值、变量或表达式 |
| `local?` | `boolean` | 写入当前局部环境 |
| `global?` | `boolean` | 写入持久化玩家数据，优先于 local |

## 示例

```openvn
setVar:coins=2;
setVar:coins=coins+1;
setVar:visited=true -global;
setVar:dice=random(1,6) -local;
:还有 {coins} 枚硬币，骰子是 {dice}。;
```

指令编号 `17`。解析时默认带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
