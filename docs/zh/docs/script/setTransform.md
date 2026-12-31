---
title: "setTransform · 改变 DOM 图层位置与透明度"
description: "改变 DOM 图层位置与透明度。"
---

# setTransform · 改变 DOM 图层位置与透明度

[文档首页](../README.md) · [返回本章](README.md)

内容需为有效 JSON。背景目标使用 bg。[DOM 舞台](../ui/createDomStage.md) 读取此状态。当前默认 Pixi 舞台不应用该变换。

## 写法

```text
setTransform:JSON -target=标识 -next;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `target?` | `string` | 目标名，依次回退到 id、figureId、left、right、center |
| `position?` | `object` | JSON 内的 x、y 基于 1920 × 1080 |
| `scale?` | `object` | 水平与垂直比例 x、y，默认 1 |
| `rotation?` | `number` | 弧度，默认 0 |
| `alpha?` | `number` | 不透明度，建议 0 到 1 |

## 示例

```openvn
changeFigure:lin.webp -id=guide -next;
setTransform:{"position":{"x":480,"y":540},"alpha":0.8} -target=guide -next;
夏:这里！;
```

指令编号 `29`。解析时默认不带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
