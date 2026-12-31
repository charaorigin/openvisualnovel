---
title: "changeFigure · 放置和移除立绘"
description: "放置和移除立绘。"
---

# changeFigure · 放置和移除立绘

[文档首页](../README.md) · [返回本章](README.md)

标识决定替换哪一层，left 和 right 决定水平位置。移除时沿用同一个 id。Pixi 只处理基本位置，DOM 支持更多变换。

## 写法

```text
changeFigure:文件名 -id=标识 -left -next;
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

```openvn
changeFigure:lin.webp -id=guide -left -next;
夏:你来了。;
changeFigure:none -id=guide -next;
:她走远了。;
```

指令编号 `2`。解析时默认不带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
