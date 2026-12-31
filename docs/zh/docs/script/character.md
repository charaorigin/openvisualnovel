---
title: "character · 记录角色信息"
description: "记录角色信息。"
---

# character · 记录角色信息

[文档首页](../README.md) · [返回本章](README.md)

需要自定义角色系统解释内容。示例将写入 `stage.layers['character:guide']`。可在[自定义驱动](../engine/drivers.md)的 commit 中读取。示例值仅演示数据传递。

## 写法

```text
character:guide -target=guide -next;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `内容` | `string` | 角色描述，由宿主定义 |
| `target?` | `string` | 目标名，依次回退到 id、figureId、left、right、center |

## 示例

```openvn
character:guide -target=guide -next;
:观察本次提交的舞台状态。;
```

指令编号 `37`。解析时默认不带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
