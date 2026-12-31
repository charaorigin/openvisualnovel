---
title: "parseConfig"
description: "Parse game configuration."
---

# Configuration I/O

[Docs home](../README.md) · [Back to chapter](README.md)

Parse game configuration and serialize edited entries back to text.

```text
parser.parseConfig(configText)
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `configText` | `string` | Contents of config.txt |

## Return value and behavior

Returns an array of { command, args, options } entries in line order. Pipe-separated args remain strings. Values in options can become numbers or booleans.

## Example

```js
const items = parser.parseConfig('Game_name:The Last Train;\nLanguages:zh|en -enabled;')
console.log(items[1].args)
items[0].args = ['New title']
console.log(parser.stringifyConfig(items))
```

Pass the array from `parseConfig` to `stringifyConfig(config)` to get text with a semicolon and newline per entry. It normalizes arguments and discards original comments and whitespace.

Reuse the parser from the [SceneParser](SceneParser.md) example.
