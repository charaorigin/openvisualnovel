---
title: "SceneParser"
description: "Create a standalone scene parser."
---

# SceneParser and scene parsing

[Docs home](../README.md) · [Back to chapter](README.md)

Create an independent parser for script text. File reads, conditions, jumps and effects are outside the parser.

```text
new SceneParser(assetsPrefetcher, assetSetter, addNext, config)
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `assetsPrefetcher` | `function\|undefined` | Callback for deduplicated assets. Pass undefined to skip asset and subscene scanning |
| `assetSetter` | `(name,type)=>string` | Convert file name and asset type to a path |
| `addNext` | `number[]` | Command IDs that imply next. Use ADD_NEXT_ARG_LIST |
| `config` | `ConfigItem[]\|Map` | Command table with scriptString and scriptType. Use SCRIPT_CONFIG |

## Parse a scene

Call `parse(rawScene, sceneName, sceneUrl)` with the complete script, logical scene name and identifier. The parser records `sceneUrl` without fetching it.

The result includes `sceneName`, `sceneUrl`, `sentenceList`, `assetsList` and `subSceneList`. Statements include `command`, `commandRaw`, `content`, `args` and `inlineComment`. Both `startLine` and `endLine` are zero-based and inclusive. Continuation placeholders have `isLineBreakHolder` set to true.

Omit `assetsPrefetcher` to leave asset and subscene lists empty when only statement structure matters. Asset types in `assetSetter` run from 0 to 6 in the directory order shown.

## Example

```js
import SceneParser, { SCRIPT_CONFIG, ADD_NEXT_ARG_LIST } from '@charaorigin/openvn-parser'

const parser = new SceneParser(
  assets => console.log('Referenced assets', assets),
  (file, type) => ['background', 'bgm', 'figure', 'scene', 'tex', 'vocal', 'video'][type] + '/' + file,
  ADD_NEXT_ARG_LIST,
  SCRIPT_CONFIG
)
const scene = parser.parse('Xia:Hello.;\nchangeBg:pier.webp;', 'start.txt', 'scene/start.txt')
for (const line of scene.sentenceList) {
  if (!line.isLineBreakHolder) console.log(line.startLine + 1, line.commandRaw, line.content)
}
```
