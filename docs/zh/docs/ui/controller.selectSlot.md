---
title: "controller.selectSlot"
description: "选择当前页的档位。"
---

# controller.selectSlot

[文档首页](../README.md) · [返回本章](README.md)

选择当前页的档位。

```text
controller.selectSlot(slot)
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `slot` | `number` | 全局档位，从 0 开始 |

## 返回值与行为

返回操作及刷新 Promise。忙碌、跨页、销毁或读取空档时忽略。

## 示例

```js
await controller.selectPage(2)
await controller.selectSlot(10)
```

变量沿用 [createSaveController](createSaveController.md) 函数内部的实例。
