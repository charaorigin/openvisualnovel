---
title: "VideoOverlay"
description: "Display autoplay video."
---

# VideoOverlay

[Docs home](../README.md) · [Back to chapter](README.md)

Display autoplay video.

```text
VideoOverlay(props)
```

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `src` | `string` | Accessible video URL |
| `onComplete` | `()=>void` | Callback at natural playback end |
| `onSkip?` | `()=>void` | Click-to-skip callback. Omit to ignore clicks |

## Return value and behavior

Returns an inline video. The host handles autoplay restrictions and unmounts the component and releases temporary URLs on completion or skip.

## Example

```tsx
import { VideoOverlay } from '@charaorigin/openvn-react'

<VideoOverlay src="./game/video/train.mp4" onComplete={() => console.log('End')} />
```

Provide your own video for this example.
