---
title: "parseConfig"
description: "解析作品配置。"
---

# 配置读写

[文档首页](../README.md) · [返回本章](README.md)

解析作品配置，并可将修改后的条目写回文本。

```text
parser.parseConfig(configText)
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `configText` | `string` | config.txt 文件内容 |

## 返回值与行为

返回按行排列的 { command, args, options } 数组。args 用竖线分隔且保留为字符串，options 中的值可转为数字和布尔值。

## 示例

```js
const items = parser.parseConfig('Game_name:末班车;\nLanguages:zh|en -enabled;')
console.log(items[1].args)
items[0].args = ['新标题']
console.log(parser.stringifyConfig(items))
```

`stringifyConfig(config)` 接收 `parseConfig` 返回的条目数组，输出每项带分号和换行的文本。它会规范化参数写法，不保留原注释和空白。

沿用 [SceneParser](SceneParser.md) 示例创建的 parser。
