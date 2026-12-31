---
title: "unlockBgm · Unlock a music track"
description: "Unlock a music track."
---

# unlockBgm · Unlock a music track

[Docs home](../README.md) · [Back to chapter](README.md)

Registers a gallery entry once per path and name. Provide the asset and set Enable_Appreciation to true in config.txt.

## Syntax

```text
unlockBgm:file -name=Display name -series=series;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `file` | `string` | Audio relative to bgm/ |
| `name?` | `string` | Display name, defaults to the asset path |
| `unlockname?` | `string` | Overrides name when specified |
| `series?` | `string` | Series, defaults to default |

## Example

```openvn
unlockBgm:station.ogg -name=The Last Train -series=Chapter One;
:A memory collected.;
```

Command ID `22`. The parser adds `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
