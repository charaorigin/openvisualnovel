---
title: "setTempAnimation · Store a temporary animation"
description: "Store a temporary animation."
---

# setTempAnimation · Store a temporary animation

[Docs home](../README.md) · [Back to chapter](README.md)

The engine retains this layer and the driver controls its duration. This example passes data through `stage.layers['setTempAnimation:guide']`. Read it in commit on a [custom driver](../engine/drivers.md).

## Syntax

```text
setTempAnimation:shake -target=guide -next;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `content` | `string` | Host-defined temporary effect |
| `target?` | `string` | Target name, falling back to id, figureId, left, right and center in order |

## Example

```openvn
setTempAnimation:shake -target=guide -next;
:Inspect the committed stage.;
```

Command ID `27`. The parser does not add `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
