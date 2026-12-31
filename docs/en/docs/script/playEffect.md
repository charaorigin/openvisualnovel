---
title: "playEffect · Play a sound effect"
description: "Play a sound effect."
---

# playEffect · Play a sound effect

[Docs home](../README.md) · [Back to chapter](README.md)

Provide vocal/bell.ogg. Use distinct IDs for simultaneous effects. Dialogue uses the voice track.

## Syntax

```text
playEffect:file -id=id;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `file` | `string` | Audio under vocal/. Use none to stop the same track |
| `volume?` | `number` | Volume percentage, default 100, clamped to 0–100 in the template |
| `id?` | `string` | Track ID, default empty string. Matching commands with the same ID replace one another |
| `loop?` | `boolean` | Loop, default false |

## Example

```openvn
playEffect:bell.ogg -id=bell -volume=70;
:The departure bell rang.;
```

Command ID `26`. The parser adds `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
