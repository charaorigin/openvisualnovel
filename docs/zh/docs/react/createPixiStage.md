---
title: "createPixiStage"
description: "创建 Pixi 图像与天气舞台。"
---

# createPixiStage

[文档首页](../README.md) · [返回本章](README.md)

创建 Pixi 图像与天气舞台。

```text
createPixiStage(resources: () => PixiResources): PixiStage
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `resources` | `()=>PixiResources` | 同步返回具有 acquireUrl(id) 的目录。每次取图返回 url 与 release() |

## 返回值与行为

返回 mount、driver、showTitle、clearTitle 和 thumbnail。画布按 1920 × 1080 设计。挂载后方可提交，React 中先渲染 [StageView](StageView.md)。

## 示例

```ts
import { createPixiStage } from '@charaorigin/openvn-react/pixi'

import { createEngine, type Catalog } from '@charaorigin/openvn-engine'
import { createBrowserResources } from '@charaorigin/openvn-engine/browser'

function resources(): Catalog {
  if (!engine.resources) throw Error('尚未挂载')
  return engine.resources
}
const stage = createPixiStage(resources)
const engine = createEngine({
  source: createBrowserResources({
    gameId: 'com.example.openvndemo', manifestUrl: './content/manifest.json'
  }),
  stage: stage.driver, thumbnail: stage.thumbnail,
  prepareTitle: catalog => stage.showTitle(catalog, 'tower.webp')
})
```
