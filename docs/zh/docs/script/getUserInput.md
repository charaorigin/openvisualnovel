---
title: "getUserInput · 询问玩家并校验输入"
description: "询问玩家并校验输入。"
---

# getUserInput · 询问玩家并校验输入

[文档首页](../README.md) · [返回本章](README.md)

等待 [submitInput](../engine/submitInput.md)。先校验，再对空串使用默认值。无默认值时空串写为一个空格。preview 模式直接使用默认值，若缺省则写空串。

## 写法

```text
getUserInput:变量名 -title=标题 -defaultValue=默认值;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `变量名` | `string` | 成功后写入游戏变量 |
| `title?` | `string` | 标题，默认 Please Input |
| `buttonText?` | `string` | 默认 OK |
| `defaultValue?` | `string` | 输入初值，默认显示空串 |
| `rule?` | `string` | JavaScript 正则表达式，无两侧斜杠 |
| `ruleFlag?` | `string` | 正则标志，如 i |
| `ruleText?` | `string` | 校验失败提示 |

## 示例

```openvn
getUserInput:hero -title=如何称呼你？ -defaultValue=夏 -buttonText=确认 -rule=^.{1,8}$ -ruleText=请输入1到8个字符;
站长:{hero}，请保管好车票。;
```

指令编号 `31`。解析时默认不带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
