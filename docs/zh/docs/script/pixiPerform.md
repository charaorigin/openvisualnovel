---
title: "pixiPerform · 开启天气粒子"
description: "开启天气粒子。"
---

# pixiPerform · 开启天气粒子

[文档首页](../README.md) · [返回本章](README.md)

Pixi 舞台按最后遍历到的天气层绘制一种粒子。切换时复用一个 id 或先清空。DOM 舞台没有粒子渲染。

## 写法

```text
pixiPerform:效果 -id=标识;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `效果` | `string` | rain 雨、heavySnow 大雪、cherryBlossoms 樱花，其他非空值使用普通白色粒子 |
| `id?` | `string` | 图层标识，省略使用效果名 |

## 示例

```openvn
pixiPerform:rain -id=weather;
:雨点打在窗上。;
pixiInit;
:雨停了。;
```

指令编号 `5`。解析时默认带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
