---
title: "createEngine"
description: "Create a story session or host a custom runtime."
---

# createEngine

[Docs home](../README.md) · [Back to chapter](README.md)

Use `StoryOptions` to create the built-in story engine. All you need is a `source` that can read the entry scene. This example integrates the SDK into a standalone Node.js project. For the default template, start with the [template workflow](../guide/README.md).

```js
import { createEngine } from '@charaorigin/openvn-engine'

const engine = createEngine({
  source: {
    async readText(id) {
      if (id === 'scene/start.txt') return 'Xia:I got the ticket.;\n:The train is arriving.;\nend;'
      throw new Error('Cannot find ' + id)
    }
  }
})
try {
  await engine.boot()
  await engine.start()
  console.log(engine.getSnapshot().dialog) // ['I got the ticket.']
  engine.advance()
  console.log(engine.getSnapshot().dialog) // ['The train is arriving.']
} finally {
  await engine.dispose()
}
```

## createEngine(options) → Engine

In the table, `?` means optional. Use `StorySource` for in-memory scripts. A `ResourceProvider` mounts an asset catalog and enables title preparation.

| Parameter | Type | Description |
| --- | --- | --- |
| `source` | `StorySource\|ResourceProvider` | Implement `readText(id, task?) → Promise<string>` or `mount(task) → Promise<MountedCatalog>` |
| `languages?` | `StoryLanguage[]` | Each entry has a unique code, a label and an optional sceneDir. See [setLanguage](setLanguage.md) |
| `language?` | `string` | Initial language code, defaults to the first entry in languages. Omit if there is no list |
| `entry?` | `string` | Entry file, default `start.txt`. The reader receives a `scene/` prefix |
| `config?` | `string` | Configuration path. Automatically uses `config.txt` if present in the catalog. Pass an empty string to skip |
| `globals?` | `GameVariables` | Default globals override configuration values. Existing script-managed player globals take precedence |
| `gameKey?` | `string` | Nonempty storage prefix. Falls back to `Game_key`, the provider’s `gameId`, then `openvn` |
| `prepareTitle?` | `(catalog,task)=>Promise<void>` | Prepare the title after reading the entry and before activating the catalog. Access assets through the supplied catalog |
| `preview?` | `boolean` | Off by default. Uses default input and tries `defaultChoose` for choices |
| `editor?` | `boolean` | Off by default. Enables [previewScene](previewScene.md) |
| `clock?` | `Clock` | Implement `after(callback, ms)` and `every(callback, ms)`, each returning a cancel function. Defaults to platform timers |
| `textDelay?` | `number` | Milliseconds per Unicode code point, default 0 |
| `autoDelay?` | `number` | Autoplay interval, default 900 ms |
| `stage?` | `StageDriver` | Receive stage snapshots and effects. See [drivers](drivers.md) |
| `media?` | `MediaDriver` | Play music, sound effects and video |
| `onIntent?` | `(intent)=>void` | Receive stage or media commands, excluding ordinary assignments and jumps |
| `onUserAdvance?` | `()=>void` | Handle valid manual advances before finishing effects |
| `onUnlock?` | `(sceneId)=>void` | Called when a scene first commits a batch containing say |
| `storage?` | `StorageDriver` | Defaults to [memoryStorage](memoryStorage.md). Use [indexedStorage](indexedStorage.md) to persist across reloads |
| `thumbnail?` | `()=>Promise<string>` | Regular save thumbnail as a persistent string. Leave blank on failure or for blob URLs |
| `flowchart?` | `{chart:string,node:string,scene:string}[]` | Save a node matching the scene file name on the first line of dialogue |
| `onStorageError?` | `(error:unknown)=>void` | Receive background write errors |
| `onOptionsChanged?` | `()=>void` | Have the host reapply options after a successful write |

The returned `Engine` starts in `idle`. Call [boot](boot.md), then [start](start.md). Only an active mounted catalog populates `engine.resources`. Plain text sources always yield `null`.

## createEngine(options) → HostedEngine

Passing `createRuntime` selects the managed overload. The host controls progression. The result exposes boot, start, disposal, startup state and snapshot subscriptions.

| Parameters | Type | Description |
| --- | --- | --- |
| `clock` | `Clock` | Timer interface as above |
| `initialStage` | `StageData` | Requires GameVar and showText, optionally currentDialogSegments |
| `cloneStage` | `(stage)=>Stage` | Clone the stage to isolate the committed view from ongoing changes |
| `createRuntime` | `(session)=>Runtime` | Return async initialize(task) and start(). Commit with session.commitStage(sceneId?) |

```js
import { createEngine } from '@charaorigin/openvn-engine'

const hosted = createEngine({
  clock: {
    after(fn, ms) { const id = setTimeout(fn, ms); return () => clearTimeout(id) },
    every(fn, ms) { const id = setInterval(fn, ms); return () => clearInterval(id) }
  },
  initialStage: { GameVar: {}, showText: '' },
  cloneStage: value => structuredClone(value),
  createRuntime: session => ({
    async initialize(task) { task.assertCurrent() },
    async start() {
      session.calculation.showText = 'The train is arriving.'
      session.commitStage('platform')
    }
  })
})
await hosted.boot()
await hosted.start()
console.log(hosted.getSnapshot().dialog)
await hosted.dispose()
```
