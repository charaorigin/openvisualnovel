---
title: "SceneParser"
description: "创建独立场景解析器。"
---

# SceneParser 与场景解析

[文档首页](../README.md) · [返回本章](README.md)

创建独立场景解析器并解析剧本。解析器本身不读取文件，也不执行条件、跳转或演出。

```text
new SceneParser(assetsPrefetcher, assetSetter, addNext, config)
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `assetsPrefetcher` | `function\|undefined` | 收集去重资源的回调，传 undefined 跳过资源与子场景扫描 |
| `assetSetter` | `(name,type)=>string` | 将文件名和资源类型转为路径 |
| `addNext` | `number[]` | 默认加 next 的命令编号，可用 ADD_NEXT_ARG_LIST |
| `config` | `ConfigItem[]\|Map` | 命令表，每项含 scriptString 和 scriptType，可用 SCRIPT_CONFIG |

## 解析场景

`parse(rawScene, sceneName, sceneUrl)` 接收完整文本、逻辑场景名和场景标识。`sceneUrl` 只记录来源，不会触发请求。

返回对象包含 `sceneName`、`sceneUrl`、`sentenceList`、`assetsList` 和 `subSceneList`。语句包含 `command`、`commandRaw`、`content`、`args`、`inlineComment` 等字段。`startLine` 和 `endLine` 从 0 开始且包含首尾。续行占位语句的 `isLineBreakHolder` 为 true。

`assetsPrefetcher` 未提供时，资源和子场景列表为空，适合只需要语句结构的工具。`assetSetter` 的资源类型编号从 0 到 6，依次对应示例中的目录。

## 示例

```js
import SceneParser, { SCRIPT_CONFIG, ADD_NEXT_ARG_LIST } from '@charaorigin/openvn-parser'

const parser = new SceneParser(
  assets => console.log('引用资源', assets),
  (file, type) => ['background', 'bgm', 'figure', 'scene', 'tex', 'vocal', 'video'][type] + '/' + file,
  ADD_NEXT_ARG_LIST,
  SCRIPT_CONFIG
)
const scene = parser.parse('夏:你好。;\nchangeBg:pier.webp;', 'start.txt', 'scene/start.txt')
for (const line of scene.sentenceList) {
  if (!line.isLineBreakHolder) console.log(line.startLine + 1, line.commandRaw, line.content)
}
```
