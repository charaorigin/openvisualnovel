---
title: "setAnimation · Store an animation"
description: "Store an animation."
---

# setAnimation · Store an animation

[Docs home](../README.md) · [Back to chapter](README.md)

The default stage leaves animation files to the host. This example passes data through `stage.layers['setAnimation:guide']`. Read it in commit on a [custom driver](../engine/drivers.md).

## Syntax

```text
setAnimation:wave -target=guide -next;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `content` | `string` | Host-defined animation name |
| `target?` | `string` | Target name, falling back to id, figureId, left, right and center in order |

## Example

```openvn
setAnimation:wave -target=guide -next;
:Inspect the committed stage.;
```

Command ID `25`. The parser does not add `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
