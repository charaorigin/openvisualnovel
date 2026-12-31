---
title: "createDomStage"
description: "创建不依赖 React 的 DOM 舞台。"
---

# createDomStage

[文档首页](../README.md) · [返回本章](README.md)

创建不依赖 React 的 DOM 舞台。

```text
createDomStage(resources): DomStage
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `resources` | `()=>Catalog` | 返回当前资源目录，需支持 acquireUrl(id) → { url, release } |

## 返回值与行为

返回 mount、driver、showTitle、clearTitle、thumbnail 和 skip。先挂载到有尺寸的定位容器。支持背景、立绘、基础变换、淡入淡出与 intro。

## 示例

```js
import { createDomStage } from '@charaorigin/openvn-ui/stage'
import '@charaorigin/openvn-ui/styles.css'

const root = document.body.appendChild(document.createElement('div'))
root.style.cssText = 'position:relative;height:60vh'
const catalog = {
  acquireUrl(id) { return { url: './game/' + id, release() {} } }
}
const stage = createDomStage(() => catalog)
const detach = stage.mount(root)
stage.driver.commit({ bgName: 'pier.webp', layers: {} })
// 临时卸载调用 detach()，不再复用时调用 stage.driver.dispose()
```

示例假设页面可直接访问 game 目录。接入分包时改用 [engine.resources](../engine/catalog.acquireUrl.md) 并将 stage.driver、stage.thumbnail 传给引擎。
