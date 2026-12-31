---
title: "Stage and media drivers"
description: "Connect stage and media drivers."
---

# Stage and media drivers

[Docs home](../README.md) · [Back to chapter](README.md)

Pass `stage` and `media` implementations of `StageDriver` and `MediaDriver` to [createEngine](createEngine.md). Each batch calls commit, dispatches commands and then calls applyEffects.

| Parameter | Type | Description |
| --- | --- | --- |
| `stage.commit(stage,restoring)` | `void` | Required. Receives a read-only Stage. restoring indicates a load or rewind |
| `stage.start?(intent,complete)` | `Cancel\|void` | Start a stage command and optionally return a cleanup function |
| `stage.applyEffects?()` | `void` | Apply effects after batch dispatch |
| `stage.settleText?()` | `void` | Reveal all remaining text when dialogue finishes |
| `media.play(intent,complete)` | `Cancel\|void` | Handle bgm, playEffect and playVideo |
| `dispose?()` | `void` | Both drivers can implement this to clean up on disposal |

The `intent` contains command, content and args. Call `complete()` when playback finishes. The engine can run the returned cleanup function on timeout, skip or scene change. Music and effects persist by command and ID. Video drivers must signal completion. This example logs the stage and skips all media.

```ts
import type { StageDriver, MediaDriver } from '@charaorigin/openvn-engine'

const stage: StageDriver = {
  commit(view, restoring) { console.log(view.bgName, view.showText, restoring) },
  start(intent) { console.log(intent.command, intent.args) }
}
const media: MediaDriver = {
  play(intent, complete) { console.log('Skip', intent.content); complete() }
}
```

You can use the [DOM stage](../ui/createDomStage.md) or [Pixi stage](../react/createPixiStage.md) directly.
