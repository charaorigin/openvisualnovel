---
title: "playVideo · Play a video clip"
description: "Play a video clip."
---

# playVideo · Play a video clip

[Docs home](../README.md) · [Back to chapter](README.md)

Provide video/train.mp4. A media driver signals continuation when playback ends or fails. Setting duration can end the clip early. Avoid looping a video with skipping disabled.

## Syntax

```text
playVideo:file -skipOff;
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `file` | `string` | Video under video/ |
| `volume?` | `number` | Volume percentage, default 100 |
| `skipOff?` | `boolean` | Disable click to skip |
| `loop?` | `boolean` | Loop playback, default false |
| `duration?` | `number` | Effect duration in milliseconds, default 0 |
| `nobreak?` | `boolean` | Prevent early completion of the current batch |

## Example

```openvn
playVideo:train.mp4 -skipOff;
:The train is long gone.;
```

Command ID `4`. The parser does not add `-next` by default. See [Common arguments and execution order](syntax.md) and the [engine command table](../engine/commands.md).
