---
title: "bgm · Play or stop looping music"
description: "Play or stop looping music."
---

# bgm · Play or stop looping music

[Docs home](../README.md) · [Back to chapter](README.md)

Provide a licensed station.ogg. The template loops it. If the browser blocks autoplay, click Enable sound.

## Syntax

```text
bgm:file -volume=Volume;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `file` | `string` | Audio under bgm/. Use none to stop the same track |
| `volume?` | `number` | Volume percentage, default 100, clamped to 0–100 in the template |
| `id?` | `string` | Track ID, default empty string. Matching commands with the same ID replace one another |
| `enter?` | `number` | Stored in stage state. The default player has no fade-in yet |
| `unlockname?` | `string` | Also unlock the track in the gallery |
| `series?` | `string` | Gallery series |

## Example

```openvn
bgm:station.ogg -volume=45;
:A familiar tune drifts across the platform.;
bgm:none;
```

Command ID `3`. The parser adds `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
