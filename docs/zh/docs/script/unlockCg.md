---
title: "unlockCg · 解锁图片鉴赏"
description: "解锁图片鉴赏。"
---

# unlockCg · 解锁图片鉴赏

[文档首页](../README.md) · [返回本章](README.md)

只登记鉴赏项，相同路径和名称不会重复添加。请准备相应素材并将 config.txt 中 Enable_Appreciation 设为 true。

## 写法

```text
unlockCg:文件 -name=展示名 -series=系列;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `文件` | `string` | 相对于 background/ 的图片 |
| `name?` | `string` | 展示名，默认取资源路径 |
| `unlockname?` | `string` | 指定时优先于 name |
| `series?` | `string` | 系列，默认 default |

## 示例

```openvn
unlockCg:pier.webp -name=末班车 -series=第一章;
:收集了一段回忆。;
```

指令编号 `21`。解析时默认带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
