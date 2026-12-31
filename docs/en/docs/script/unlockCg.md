---
title: "unlockCg · Unlock a gallery image"
description: "Unlock a gallery image."
---

# unlockCg · Unlock a gallery image

[Docs home](../README.md) · [Back to chapter](README.md)

Registers a gallery entry once per path and name. Provide the asset and set Enable_Appreciation to true in config.txt.

## Syntax

```text
unlockCg:file -name=Display name -series=series;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `file` | `string` | Image relative to background/ |
| `name?` | `string` | Display name, defaults to the asset path |
| `unlockname?` | `string` | Overrides name when specified |
| `series?` | `string` | Series, defaults to default |

## Example

```openvn
unlockCg:pier.webp -name=The Last Train -series=Chapter One;
:A memory collected.;
```

Command ID `21`. The parser adds `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
