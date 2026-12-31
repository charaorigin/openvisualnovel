---
title: "stage.showTitle"
description: "加载标题背景。"
---

# stage.showTitle

[文档首页](../README.md) · [返回本章](README.md)

加载标题背景。

```text
stage.showTitle(catalog, name): Promise<void>
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `catalog` | `object` | 具备 acquireUrl(id) 的资源目录 |
| `name` | `string` | background 目录下的图片名 |

## 返回值与行为

等待图片解码。空文件名跳过加载。标题准备期间直接使用 prepareTitle 回调给出的目录。

## 示例

```js
await stage.showTitle(catalog, 'tower.webp')
```

使用 [createPixiStage](createPixiStage.md) 创建的 stage。显示画面前需先挂载。
