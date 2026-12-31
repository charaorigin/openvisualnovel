---
title: "changeFigureDiff · 替换同一角色的差分图"
description: "替换同一角色的差分图。"
---

# changeFigureDiff · 替换同一角色的差分图

[文档首页](../README.md) · [返回本章](README.md)

把新图片写到同一个 figure 图层，按完整图片替换。位置等参数随新指令更新，需要保持位置时再次传入。

## 写法

```text
changeFigureDiff:文件名 -id=标识 -next;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `文件` | `string` | 相对 figure/ 的图片名，none 移除该层 |
| `id?` | `string` | 立绘标识，同一标识重复使用会替换 |
| `left?/right?` | `boolean` | 靠左或靠右，默认居中 |
| `target?` | `string` | 目标名，依次回退到 id、figureId、left、right、center |
| `transform?` | `JSON` | DOM 舞台接受 position、scale、rotation、alpha |
| `duration?` | `number` | 演出计时，毫秒，默认 0 |

## 示例

请先准备同一角色的两张立绘，分别保存为 `figure/stand.webp` 和 `figure/thinking.webp`。

```openvn
changeFigure:stand.webp -id=guide -right -next;
夏:让我想想。;
changeFigureDiff:thinking.webp -id=guide -right -next;
夏:走这边！;
```

指令编号 `36`。解析时默认不带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
