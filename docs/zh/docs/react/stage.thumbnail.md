---
title: "stage.thumbnail"
description: "获取存档缩略图。"
---

# stage.thumbnail

[文档首页](../README.md) · [返回本章](README.md)

获取存档缩略图。

```text
stage.thumbnail(): Promise<string>
```

## 参数

无。

## 返回值与行为

返回 320 × 180 的 JPEG 数据 URL。没有可绘制的舞台时返回空串。外部图片需符合浏览器画布跨域要求。

## 示例

```js
const image = await stage.thumbnail()
console.log(image.slice(0, 24))
```

使用 [createPixiStage](createPixiStage.md) 创建的 stage。显示画面前需先挂载。
