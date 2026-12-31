---
title: "applyStyle · Store style settings"
description: "Store style settings."
---

# applyStyle · Store style settings

[Docs home](../README.md) · [Back to chapter](README.md)

Put static template styles in userStyleSheet.css. This example writes to `stage.layers['applyStyle:guide']`. Read it in commit on a [custom driver](../engine/drivers.md). The value only illustrates data transfer.

## Syntax

```text
applyStyle:night -target=guide -next;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `content` | `string` | Host-defined style name or data |
| `target?` | `string` | Target name, falling back to id, figureId, left, right and center in order |

## Example

```openvn
applyStyle:night -target=guide -next;
:Inspect the committed stage.;
```

Command ID `32`. The parser adds `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
