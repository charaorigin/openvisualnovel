---
title: "callScene · 调用有返回值的子场景"
description: "调用有返回值的子场景。"
---

# callScene · 调用有返回值的子场景

[文档首页](../README.md) · [返回本章](README.md)

先创建 `scene/ticket.txt`，写入 `return:price+1;`。运行下例应显示支付了 4 元。嵌套最多 64 层。子场景结束时恢复调用者局部环境。

## 写法

```text
callScene:子场景.txt -参数名=值 -writeReturnTo=变量名;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `文件名` | `string` | 相对于 scene/ 的 .txt 路径 |
| `参数名?` | `scalar` | 作为局部变量传入，支持多个不同名称 |
| `writeReturnTo?` | `string` | 把子场景返回值写入此游戏变量 |

## 示例

```openvn
callScene:ticket.txt -price=3 -writeReturnTo=paid;
:支付了 {paid} 元。;
```

指令编号 `19`。解析时默认不带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
