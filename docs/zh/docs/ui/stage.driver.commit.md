---
title: "stage.driver.commit"
description: "提交舞台画面。"
---

# stage.driver.commit

[文档首页](../README.md) · [返回本章](README.md)

提交舞台画面。

```text
stage.driver.commit(scene, restoring?)
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `scene.bgName` | `string` | 背景文件名，传空串清除 |
| `scene.layers` | `Record<string,Intent>` | figure:标识 对应立绘，intent 包含 command、content、args |
| `restoring?` | `boolean` | 默认 false，读档时为 true，取消动画并清理退场图层 |

## 返回值与行为

无返回值。图片异步解码。变换通过 setTransform:目标 图层提供。

## 示例

```js
stage.driver.commit({ bgName: 'pier.webp', layers: {
  'figure:guide': { command: 'changeFigure', content: 'lin.webp', args: { left: true } }
} })
```

使用 [createDomStage](createDomStage.md) 创建的 stage。显示画面前需先挂载。
