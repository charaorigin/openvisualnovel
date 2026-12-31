---
title: "pixiPerform · Start weather particles"
description: "Start weather particles."
---

# pixiPerform · Start weather particles

[Docs home](../README.md) · [Back to chapter](README.md)

Pixi draws one particle effect using the last weather layer visited. Reuse an ID or clear layers before switching. The DOM stage has no particle renderer.

## Syntax

```text
pixiPerform:effect -id=id;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `effect` | `string` | rain, heavySnow or cherryBlossoms. Other nonempty values produce ordinary white particles |
| `id?` | `string` | Layer ID, defaults to the effect name |

## Example

```openvn
pixiPerform:rain -id=weather;
:Rain taps on the window.;
pixiInit;
:The rain stopped.;
```

Command ID `5`. The parser adds `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
