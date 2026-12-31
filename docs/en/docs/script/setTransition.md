---
title: "setTransition · Store transition settings"
description: "Store transition settings."
---

# setTransition · Store transition settings

[Docs home](../README.md) · [Back to chapter](README.md)

For built-in DOM fades, use duration on changeFigure. This example passes data through `stage.layers['setTransition:guide']`. Read it in commit on a [custom driver](../engine/drivers.md).

## Syntax

```text
setTransition:fade -target=guide -next;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `content` | `string` | Host-supported transition settings |
| `target?` | `string` | Target name, falling back to id, figureId, left, right and center in order |

## Example

```openvn
setTransition:fade -target=guide -next;
:Inspect the committed stage.;
```

Command ID `30`. The parser adds `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
