---
title: "intro · 居中展示章节文字"
description: "居中展示章节文字。"
---

# intro · 居中展示章节文字

[文档首页](../README.md) · [返回本章](README.md)

Pixi 和 DOM 舞台在下一次画面提交时清空 intro。省略 -continue 时可由玩家推进。

## 写法

```text
intro:第一行|第二行 -duration=毫秒 -continue;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `正文` | `string` | 用竖线分行 |
| `duration?` | `number` | 演出计时，毫秒，默认 0 |
| `continue?` | `boolean` | 演出结束后继续 |
| `nobreak?` | `boolean` | 不允许玩家提前结束当前批次的演出 |

## 示例

```openvn
intro:第一章|末班车 -duration=1500 -continue;
:月台空空荡荡。;
```

指令编号 `7`。解析时默认不带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
