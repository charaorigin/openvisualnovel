---
title: "changeFigure · Place and remove sprites"
description: "Place and remove sprites."
---

# changeFigure · Place and remove sprites

[Docs home](../README.md) · [Back to chapter](README.md)

The ID selects the layer to replace. Use left and right for horizontal placement and the same ID for removal. Pixi handles basic positioning. DOM supports additional transforms.

## Syntax

```text
changeFigure:filename -id=id -left -next;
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

```openvn
changeFigure:lin.webp -id=guide -left -next;
Xia:You came.;
changeFigure:none -id=guide -next;
:She walked away.;
```

Command ID `2`. The parser does not add `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
