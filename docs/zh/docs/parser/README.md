---
title: "Parser · 文本解析"
description: "解析剧本、提取素材引用并读写配置文件。"
---

# Parser · 文本解析

[文档首页](../README.md)

CLI 创建的项目已内置解析器，可用于编辑器、资源检查和配置工具。只想检查当前作品的剧本和资源时，在作品目录运行 `openvn inspect`。

```js
import SceneParser, { SCRIPT_CONFIG, ADD_NEXT_ARG_LIST } from '@charaorigin/openvn-parser'

const parser = new SceneParser(
  assets => console.log('引用资源', assets),
  (file, type) => ['background', 'bgm', 'figure', 'scene', 'tex', 'vocal', 'video'][type] + '/' + file,
  ADD_NEXT_ARG_LIST,
  SCRIPT_CONFIG
)
const scene = parser.parse('夏:开车了。;', 'start.txt', 'scene/start.txt')
console.log(scene.sentenceList[0].content) // 开车了。
```

只关心正文和行号时，首个构造参数传 `undefined`。解析不会执行条件和跳转。要在应用中推进剧情，请参阅 [Engine API](../engine/README.md)。引擎运行时指令范围以[脚本手册](../script/README.md)为准。

## API

- [`SceneParser`](SceneParser.md)　创建解析器并解析场景
- [`parseConfig`](parseConfig.md)　读取和写回作品配置

解析器还导出默认指令配置常量。续行折叠属于 `parse` 的内部处理。样式转换工具也随包导出，适合有对应需求的集成项目。
