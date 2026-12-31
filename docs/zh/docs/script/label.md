---
title: "label · 标记场景内的位置"
description: "标记场景内的位置。"
---

# label · 标记场景内的位置

[文档首页](../README.md) · [返回本章](README.md)

标签自身不暂停，也不阻止从上方自然执行过来。分支末尾用 jumpLabel 汇合或用 end 收尾。

## 写法

```text
label:标识;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `标识` | `string` | 本场景唯一，建议不含点号和空格 |

## 示例

```openvn
jumpLabel:gate;
:这句会被跳过。;
label:gate;
:请出示车票。;
```

指令编号 `14`。解析时默认带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
