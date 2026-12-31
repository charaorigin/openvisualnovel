---
title: "stage.mount"
description: "挂载舞台。"
---

# stage.mount

[文档首页](../README.md) · [返回本章](README.md)

挂载舞台。

```text
stage.mount(root)
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `root` | `HTMLDivElement` | 有明确宽高的舞台容器 |

## 返回值与行为

返回卸载函数，卸载后可再次挂载。已有挂载或永久销毁后再次挂载会抛错。

## 示例

```js
const root = document.body.appendChild(document.createElement('div'))
root.style.cssText = 'position:relative;height:60vh'
const detach = stage.mount(root)
detach()
```

使用 [createPixiStage](createPixiStage.md) 创建的 stage。请在首次挂载前运行。
