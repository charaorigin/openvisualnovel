---
title: "controller.destroy"
description: "停止控制器更新。"
---

# controller.destroy

[文档首页](../README.md) · [返回本章](README.md)

停止控制器更新。

```text
controller.destroy()
```

## 参数

无。

## 返回值与行为

无返回值。使在途刷新失效，宿主仍需销毁界面。

## 示例

```js
controller.destroy()
grid.destroy()
```

变量沿用 [createSaveController](createSaveController.md) 函数内部的实例。
