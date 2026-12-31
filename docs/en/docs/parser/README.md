---
title: "Parser · Text parsing"
description: "Parse scripts, collect asset references and read and write configuration."
---

# Parser · Text parsing

[Docs home](../README.md)

CLI projects include the parser for editors, asset checks and configuration tools. To check the current game, run `openvn inspect` in the project directory.

```js
import SceneParser, { SCRIPT_CONFIG, ADD_NEXT_ARG_LIST } from '@charaorigin/openvn-parser'

const parser = new SceneParser(
  assets => console.log('Referenced assets', assets),
  (file, type) => ['background', 'bgm', 'figure', 'scene', 'tex', 'vocal', 'video'][type] + '/' + file,
  ADD_NEXT_ARG_LIST,
  SCRIPT_CONFIG
)
const scene = parser.parse('Xia:The train is leaving.;', 'start.txt', 'scene/start.txt')
console.log(scene.sentenceList[0].content) // The train is leaving.
```

Pass `undefined` as the first constructor argument if you only need text and line numbers. Parsing skips execution of conditions and jumps. See the [Engine API](../engine/README.md) for playback and the [script reference](../script/README.md) for supported runtime commands.

## API

- [`SceneParser`](SceneParser.md) — Create a parser and parse a scene
- [`parseConfig`](parseConfig.md) — Read and write game settings

The parser also exports default command constants and style conversion tools. The `parse` method handles line continuations internally.
