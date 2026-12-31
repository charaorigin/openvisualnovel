---
title: "changeScene · Switch to another file"
description: "Switch to another file."
---

# changeScene · Switch to another file

[Docs home](../README.md) · [Back to chapter](README.md)

Starts at the first line of the target file without saving a return point. Paths cannot include empty segments, dot segments, queries or fragments. On read failure use [retryScene](../engine/retryScene.md).

## Syntax

```text
changeScene:filename;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `filename` | `string` | Relative to scene/. Must end in .txt and may contain subdirectories |

## Example

```openvn
changeScene:post.txt;
```

Command ID `9`. The parser does not add `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
