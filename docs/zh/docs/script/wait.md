---
title: "wait · 等待指定时间"
description: "等待指定时间。"
---

# wait · 等待指定时间

[文档首页](../README.md) · [返回本章](README.md)

等待结束后自动推进。普通等待可点击跳过。加 -next 会继续收集下一条指令，不能用来隔开两个镜头。

## 写法

```text
wait:毫秒 -nobreak;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `毫秒` | `number` | 建议非负整数 |
| `nobreak?` | `boolean` | 不允许玩家提前结束当前批次的演出 |

## 示例

```openvn
wait:600 -nobreak;
:广播响了。;
```

指令编号 `33`。解析时默认不带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
