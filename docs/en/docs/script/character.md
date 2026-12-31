---
title: "character · Store character information"
description: "Store character information."
---

# character · Store character information

[Docs home](../README.md) · [Back to chapter](README.md)

A custom character system interprets the content. This example passes data through `stage.layers['character:guide']`. Read it in commit on a [custom driver](../engine/drivers.md).

## Syntax

```text
character:guide -target=guide -next;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `content` | `string` | Host-defined character description |
| `target?` | `string` | Target name, falling back to id, figureId, left, right and center in order |

## Example

```openvn
character:guide -target=guide -next;
:Inspect the committed stage.;
```

Command ID `37`. The parser does not add `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
