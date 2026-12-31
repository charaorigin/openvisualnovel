---
title: "舞台与媒体驱动"
description: "对接舞台和媒体驱动。"
---

# 舞台与媒体驱动

[文档首页](../README.md) · [返回本章](README.md)

传给 [createEngine](createEngine.md) 的 `stage` 和 `media` 分别实现 `StageDriver`、`MediaDriver`。一次提交先执行 commit，然后分发指令，最后调用 applyEffects。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `stage.commit(stage,restoring)` | `void` | 必需。接收只读 Stage，restoring 标记读档或回溯 |
| `stage.start?(intent,complete)` | `Cancel\|void` | 开始舞台指令，可返回清理函数 |
| `stage.applyEffects?()` | `void` | 批次分发完毕后应用效果 |
| `stage.settleText?()` | `void` | 对白演出结算时补全文字 |
| `media.play(intent,complete)` | `Cancel\|void` | 接收 bgm、playEffect 和 playVideo |
| `dispose?()` | `void` | 两种驱动均可实现，会话销毁时清理 |

`intent` 含 command、content 与 args。主动结束时调用 `complete()`。引擎可在计时到期、跳过或换场时调用返回的清理函数。背景音乐与音效按命令和 id 保持，视频驱动需要通知结束。下例只打印舞台并跳过所有媒体。

```ts
import type { StageDriver, MediaDriver } from '@charaorigin/openvn-engine'

const stage: StageDriver = {
  commit(view, restoring) { console.log(view.bgName, view.showText, restoring) },
  start(intent) { console.log(intent.command, intent.args) }
}
const media: MediaDriver = {
  play(intent, complete) { console.log('跳过', intent.content); complete() }
}
```

可直接用 [DOM 舞台](../ui/createDomStage.md) 或 [Pixi 舞台](../react/createPixiStage.md)。
