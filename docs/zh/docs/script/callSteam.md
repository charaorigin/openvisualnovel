---
title: "callSteam · 请求解锁 Steam 成就"
description: "请求解锁 Steam 成就。"
---

# callSteam · 请求解锁 Steam 成就

[文档首页](../README.md) · [返回本章](README.md)

需宿主提供 electronFuncs.steam，且在配置中设置 Steam_AppID。普通网页没有对应桥接时不会解锁。

## 写法

```text
callSteam:unlock -achievementId=成就标识;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `内容` | `string` | 当前适配器只读取参数 |
| `achievementId` | `string` | Steam 成就标识，缺省不发送请求 |

## 示例

```openvn
callSteam:unlock -achievementId=FIRST_TRIP;
:第一次旅行结束。;
```

指令编号 `34`。解析时默认带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
