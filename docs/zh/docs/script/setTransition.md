---
title: "setTransition · 记录转场配置"
description: "记录转场配置。"
---

# setTransition · 记录转场配置

[文档首页](../README.md) · [返回本章](README.md)

内置 DOM 换图淡入淡出用 changeFigure 的 duration 控制。示例将写入 `stage.layers['setTransition:guide']`。可在[自定义驱动](../engine/drivers.md)的 commit 中读取。示例值仅演示数据传递。

## 写法

```text
setTransition:fade -target=guide -next;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `内容` | `string` | 宿主识别的转场配置 |
| `target?` | `string` | 目标名，依次回退到 id、figureId、left、right、center |

## 示例

```openvn
setTransition:fade -target=guide -next;
:观察本次提交的舞台状态。;
```

指令编号 `30`。解析时默认带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
