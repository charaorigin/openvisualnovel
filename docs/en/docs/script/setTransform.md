---
title: "setTransform · Change DOM layer position and opacity"
description: "Change DOM layer position and opacity."
---

# setTransform · Change DOM layer position and opacity

[Docs home](../README.md) · [Back to chapter](README.md)

Supply valid JSON. Use bg for the background. The [DOM stage](../ui/createDomStage.md) reads this state. The default Pixi stage ignores this transform.

## Syntax

```text
setTransform:JSON -target=id -next;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `target?` | `string` | Target name, falling back to id, figureId, left, right and center in order |
| `position?` | `object` | JSON coordinates x and y use a 1920 × 1080 reference |
| `scale?` | `object` | Horizontal and vertical scales x and y, default 1 |
| `rotation?` | `number` | Radians, default 0 |
| `alpha?` | `number` | Opacity, recommended range 0 to 1 |

## Example

```openvn
changeFigure:lin.webp -id=guide -next;
setTransform:{"position":{"x":480,"y":540},"alpha":0.8} -target=guide -next;
Xia:Over here!;
```

Command ID `29`. The parser does not add `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
