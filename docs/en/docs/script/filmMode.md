---
title: "filmMode · Store cinematic mode"
description: "Store cinematic mode."
---

# filmMode · Store cinematic mode

[Docs home](../README.md) · [Back to chapter](README.md)

The template leaves letterboxing to the host. This example passes data through `stage.enableFilm`. Read it in commit on a [custom driver](../engine/drivers.md).

## Syntax

```text
filmMode:on -next;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `content` | `string` | Host-defined mode |

## Example

```openvn
filmMode:on -next;
:Inspect the committed stage.;
```

Command ID `23`. The parser adds `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
