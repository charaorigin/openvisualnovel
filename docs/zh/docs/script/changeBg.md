---
title: "changeBg · 切换背景"
description: "切换背景。"
---

# changeBg · 切换背景

[文档首页](../README.md) · [返回本章](README.md)

背景名写入 bgName。Pixi 按比例铺满画面，DOM 舞台可用 duration 淡入淡出。加 -next 可与下一句一同显示。

## 写法

```text
changeBg:文件名 -next;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `文件` | `string` | background/ 下的图片名，none 清空 |
| `duration?` | `number` | 演出计时，毫秒，默认 0 |
| `unlockname?` | `string` | 同时解锁鉴赏图 |
| `series?` | `string` | 鉴赏系列 |

## 示例

```openvn
changeBg:pier.webp -next;
:夜色已经很深。;
changeBg:none -next;
:灯熄灭了。;
```

指令编号 `1`。解析时默认不带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
