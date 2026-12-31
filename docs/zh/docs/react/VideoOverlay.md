---
title: "VideoOverlay"
description: "显示自动播放的视频。"
---

# VideoOverlay

[文档首页](../README.md) · [返回本章](README.md)

显示自动播放的视频。

```text
VideoOverlay(props)
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `src` | `string` | 可访问的视频 URL |
| `onComplete` | `()=>void` | 视频自然结束回调 |
| `onSkip?` | `()=>void` | 点击跳过回调，省略则不处理跳过 |

## 返回值与行为

返回内联 video。宿主处理自动播放限制，结束或跳过时卸载组件并释放临时 URL。

## 示例

```tsx
import { VideoOverlay } from '@charaorigin/openvn-react'

<VideoOverlay src="./game/video/train.mp4" onComplete={() => console.log('结束')} />
```

示例需自行准备视频文件。
