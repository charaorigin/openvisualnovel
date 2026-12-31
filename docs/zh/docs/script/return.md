---
title: "return · 从子场景返回"
description: "从子场景返回。"
---

# return · 从子场景返回

[文档首页](../README.md) · [返回本章](README.md)

将示例放入 [callScene](callScene.md) 的 ticket.txt。执行后从调用行的下一行继续。子场景自然读到末尾也会返回空串。顶层 return 会结束剧情。

## 写法

```text
return:表达式;
return;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `表达式?` | `scalar` | 返回值，省略为空字符串 |

## 示例

```openvn
return:price+1;
```

指令编号 `35`。解析时默认不带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
