---
title: "stage.driver.dispose"
description: "永久销毁舞台。"
---

# stage.driver.dispose

[文档首页](../README.md) · [返回本章](README.md)

永久销毁舞台。

```text
stage.driver.dispose()
```

## 参数

无。

## 返回值与行为

无返回值。释放图片、画布或 DOM 节点。引擎接管驱动时由 [dispose](../engine/dispose.md) 调用。

## 示例

```js
stage.driver.dispose()
```

使用 [createPixiStage](createPixiStage.md) 创建的 stage。显示画面前需先挂载。
