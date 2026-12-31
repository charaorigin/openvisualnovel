---
title: "setFilter · Store a filter"
description: "Store a filter."
---

# setFilter · Store a filter

[Docs home](../README.md) · [Back to chapter](README.md)

The default stage has no filters. This example passes data through `stage.layers['setFilter:guide']`. Read it in commit on a [custom driver](../engine/drivers.md).

## Syntax

```text
setFilter:blur -target=guide -next;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `content` | `string` | Host-supported filter name or parameters |
| `target?` | `string` | Target name, falling back to id, figureId, left, right and center in order |

## Example

```openvn
setFilter:blur -target=guide -next;
:Inspect the committed stage.;
```

Command ID `13`. The parser does not add `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
