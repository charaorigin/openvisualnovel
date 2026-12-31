---
title: "changeFigureDiff · Change a character sprite variant"
description: "Change a character sprite variant."
---

# changeFigureDiff · Change a character sprite variant

[Docs home](../README.md) · [Back to chapter](README.md)

Replaces the entire image in the same figure layer. The new command also updates placement and other arguments. Repeat them to preserve the position.

## Syntax

```text
changeFigureDiff:filename -id=id -next;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `file` | `string` | Image relative to figure/. Use none to remove the layer |
| `id?` | `string` | Sprite ID. Reuse to replace the sprite |
| `left?/right?` | `boolean` | Align left or right, centered by default |
| `target?` | `string` | Target name, falling back to id, figureId, left, right and center in order |
| `transform?` | `JSON` | DOM supports position, scale, rotation and alpha |
| `duration?` | `number` | Effect duration in milliseconds, default 0 |

## Example

Prepare two sprites for one character as `figure/stand.webp` and `figure/thinking.webp`.

```openvn
changeFigure:stand.webp -id=guide -right -next;
Xia:Let me think.;
changeFigureDiff:thinking.webp -id=guide -right -next;
Xia:This way!;
```

Command ID `36`. The parser does not add `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
