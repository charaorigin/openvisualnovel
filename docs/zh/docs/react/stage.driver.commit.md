---
title: "stage.driver.commit"
description: "提交舞台画面。"
---

# stage.driver.commit

[文档首页](../README.md) · [返回本章](README.md)

提交舞台画面。

```text
stage.driver.commit(scene)
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `scene.bgName` | `string` | 背景文件名，传空串清除 |
| `scene.layers` | `Record<string,Intent>` | figure:标识 对应立绘，intent 包含 command、content、args |

## 返回值与行为

无返回值。图片异步解码。最后遍历到的 pixi: 图层控制天气。

## 示例

```js
stage.driver.commit({ bgName: 'pier.webp', layers: {
  'figure:guide': { command: 'changeFigure', content: 'lin.webp', args: { left: true } }
} })
```

使用 [createPixiStage](createPixiStage.md) 创建的 stage。显示画面前需先挂载。
