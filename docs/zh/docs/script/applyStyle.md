---
title: "applyStyle · 记录样式设置"
description: "记录样式设置。"
---

# applyStyle · 记录样式设置

[文档首页](../README.md) · [返回本章](README.md)

当前模板的静态样式可以写入 userStyleSheet.css。示例将写入 `stage.layers['applyStyle:guide']`。可在[自定义驱动](../engine/drivers.md)的 commit 中读取。示例值仅演示数据传递。

## 写法

```text
applyStyle:night -target=guide -next;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `内容` | `string` | 宿主定义的样式名或数据 |
| `target?` | `string` | 目标名，依次回退到 id、figureId、left、right、center |

## 示例

```openvn
applyStyle:night -target=guide -next;
:观察本次提交的舞台状态。;
```

指令编号 `32`。解析时默认带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
