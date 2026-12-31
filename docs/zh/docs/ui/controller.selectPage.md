---
title: "controller.selectPage"
description: "请求指定页。"
---

# controller.selectPage

[文档首页](../README.md) · [返回本章](README.md)

请求指定页。

```text
controller.selectPage(page)
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `page` | `number` | 从 1 开始的安全整数 |

## 返回值与行为

有效时返回刷新 Promise，无效页码或销毁后返回 undefined。

## 示例

```js
await controller.selectPage(2)
```

变量沿用 [createSaveController](createSaveController.md) 函数内部的实例。
