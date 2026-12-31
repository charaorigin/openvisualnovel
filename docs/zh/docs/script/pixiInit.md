---
title: "pixiInit · 清空全部天气图层"
description: "清空全部天气图层。"
---

# pixiInit · 清空全部天气图层

[文档首页](../README.md) · [返回本章](README.md)

删除所有以 pixi: 开头的舞台图层，不影响背景或立绘。

## 写法

```text
pixiInit;
```

## 参数

没有专用参数。

## 示例

```openvn
pixiPerform:heavySnow;
:雪落了下来。;
pixiInit;
:天放晴了。;
```

指令编号 `6`。解析时默认带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
