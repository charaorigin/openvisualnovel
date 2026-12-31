---
title: "filmMode · 记录电影模式"
description: "记录电影模式。"
---

# filmMode · 记录电影模式

[文档首页](../README.md) · [返回本章](README.md)

模板不会自动绘制电影黑边。示例将写入 `stage.enableFilm`。可在[自定义驱动](../engine/drivers.md)的 commit 中读取。示例值仅演示数据传递。

## 写法

```text
filmMode:on -next;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `内容` | `string` | 模式值，由宿主定义 |

## 示例

```openvn
filmMode:on -next;
:观察本次提交的舞台状态。;
```

指令编号 `23`。解析时默认带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
