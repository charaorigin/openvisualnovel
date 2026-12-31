---
title: "setFilter · 记录滤镜"
description: "记录滤镜。"
---

# setFilter · 记录滤镜

[文档首页](../README.md) · [返回本章](README.md)

默认舞台未实现滤镜。示例将写入 `stage.layers['setFilter:guide']`。可在[自定义驱动](../engine/drivers.md)的 commit 中读取。示例值仅演示数据传递。

## 写法

```text
setFilter:blur -target=guide -next;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `内容` | `string` | 宿主识别的滤镜名或参数 |
| `target?` | `string` | 目标名，依次回退到 id、figureId、left、right、center |

## 示例

```openvn
setFilter:blur -target=guide -next;
:观察本次提交的舞台状态。;
```

指令编号 `13`。解析时默认不带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
