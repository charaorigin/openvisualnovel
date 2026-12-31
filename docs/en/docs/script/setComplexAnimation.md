---
title: "setComplexAnimation · Store a composite animation"
description: "Store a composite animation."
---

# setComplexAnimation · Store a composite animation

[Docs home](../README.md) · [Back to chapter](README.md)

Extend the driver to coordinate multiple actions. This example passes data through `stage.layers['setComplexAnimation:guide']`. Read it in commit on a [custom driver](../engine/drivers.md).

## Syntax

```text
setComplexAnimation:sequence -target=guide -next;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `content` | `string` | Host-defined sequence name or data |
| `target?` | `string` | Target name, falling back to id, figureId, left, right and center in order |

## Example

```openvn
setComplexAnimation:sequence -target=guide -next;
:Inspect the committed stage.;
```

Command ID `12`. The parser does not add `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
