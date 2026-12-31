---
title: "playVideo · 播放视频片段"
description: "播放视频片段。"
---

# playVideo · 播放视频片段

[文档首页](../README.md) · [返回本章](README.md)

准备 video/train.mp4。接入媒体驱动后，视频结束或播放错误会通知继续。设置 duration 可能提前结束。避免同时开启循环和禁止跳过。

## 写法

```text
playVideo:文件 -skipOff;
```

## 参数

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `文件` | `string` | video/ 下的视频 |
| `volume?` | `number` | 音量百分比，默认 100 |
| `skipOff?` | `boolean` | 禁止点击跳过 |
| `loop?` | `boolean` | 循环播放，默认 false |
| `duration?` | `number` | 演出计时，毫秒，默认 0 |
| `nobreak?` | `boolean` | 不允许玩家提前结束当前批次的演出 |

## 示例

```openvn
playVideo:train.mp4 -skipOff;
:列车已经远去。;
```

指令编号 `4`。解析时默认不带 `-next`。参阅[通用参数与执行顺序](syntax.md)和[引擎指令表](../engine/commands.md)。
