---
title: "setTempAnimation · 记录临时动画"
description: "记录临时动画。"
---

# setTempAnimation · 记录临时动画

[文档首页](../README.md) · [返回本章](README.md)

引擎仍会保留此层，效果时长由驱动控制。示例将写入 `stage.layers['setTempAnimation:guide']`。可在[自定义驱动](../engine/drivers.md)的 commit 中读取。示例值仅演示数据传递。

## 写法

```text
setTempAnimation:shake -target=guide -next;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `内容` | `string` | 宿主定义的临时效果 |
| `target?` | `string` | 目标名，依次回退到 id、figureId、left、right、center |

## 示例

```openvn
setTempAnimation:shake -target=guide -next;
:观察本次提交的舞台状态。;
```

指令编号 `27`。解析时默认不带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
