---
title: "createEngine"
description: "创建剧情会话或托管自定义运行时。"
---

# createEngine

[文档首页](../README.md) · [返回本章](README.md)

用 `StoryOptions` 创建内置剧情引擎。只需要提供一个能读到入口场景的 `source`。下例适用于集成 Engine SDK 的独立 Node.js 项目。基于默认模板创作作品时，请从[模板创作流程](../guide/README.md)开始。

```js
import { createEngine } from '@charaorigin/openvn-engine'

const engine = createEngine({
  source: {
    async readText(id) {
      if (id === 'scene/start.txt') return '夏:我拿到车票了。;\n:列车即将进站。;\nend;'
      throw new Error('找不到 ' + id)
    }
  }
})
try {
  await engine.boot()
  await engine.start()
  console.log(engine.getSnapshot().dialog) // ['我拿到车票了。']
  engine.advance()
  console.log(engine.getSnapshot().dialog) // ['列车即将进站。']
} finally {
  await engine.dispose()
}
```

## createEngine(options) → Engine

表中 `?` 表示可选。`StorySource` 适合内存剧本，`ResourceProvider` 会挂载资源目录并启用标题准备。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `source` | `StorySource\|ResourceProvider` | 实现 `readText(id, task?) → Promise<string>` 或 `mount(task) → Promise<MountedCatalog>` |
| `languages?` | `StoryLanguage[]` | 每项含唯一 code、label 和可选 sceneDir。见 [setLanguage](setLanguage.md) |
| `language?` | `string` | 初始语言代码，默认取 languages 第一项，未配置语言列表时省略 |
| `entry?` | `string` | 入口，默认 `start.txt`。传给读取器时自动加 `scene/` |
| `config?` | `string` | 配置文件路径。挂载目录含 `config.txt` 时自动选用，可传空串跳过 |
| `globals?` | `GameVariables` | 默认全局值，覆盖配置中的同名值。玩家已用脚本管理的全局值优先 |
| `gameKey?` | `string` | 非空存储前缀，回退顺序为 `Game_key`、资源提供者的 `gameId`、`openvn` |
| `prepareTitle?` | `(catalog,task)=>Promise<void>` | 入口读取后、目录激活前准备标题。用传入的 catalog 访问资源 |
| `preview?` | `boolean` | 默认关闭。开启后输入取默认值，选择尝试走 `defaultChoose` |
| `editor?` | `boolean` | 默认关闭。开启后提供 [previewScene](previewScene.md) |
| `clock?` | `Clock` | 实现 `after(callback, ms)` 和 `every(callback, ms)`，各返回取消函数，默认用平台计时器 |
| `textDelay?` | `number` | 每个 Unicode 码点耗时，默认 0 毫秒 |
| `autoDelay?` | `number` | 自动推进间隔，默认 900 毫秒 |
| `stage?` | `StageDriver` | 接收画面快照和演出，见[驱动接入](drivers.md) |
| `media?` | `MediaDriver` | 播放音乐、音效、视频 |
| `onIntent?` | `(intent)=>void` | 接收送到舞台或媒体的指令，不含普通赋值与跳转 |
| `onUserAdvance?` | `()=>void` | 响应有效的手动推进，结算演出前调用 |
| `onUnlock?` | `(sceneId)=>void` | 场景首次提交含 say 的批次时通知 |
| `storage?` | `StorageDriver` | 默认 [memoryStorage](memoryStorage.md)，刷新后需保留数据可用 [indexedStorage](indexedStorage.md) |
| `thumbnail?` | `()=>Promise<string>` | 普通存档截图，返回可持久化字符串。失败或 blob URL 留空 |
| `flowchart?` | `{chart:string,node:string,scene:string}[]` | 首次对白触发匹配 scene 文件名的节点存档 |
| `onStorageError?` | `(error:unknown)=>void` | 接收后台写入异常 |
| `onOptionsChanged?` | `()=>void` | 设置写入成功后让宿主重新应用选项 |

返回的 `Engine` 初始阶段为 `idle`。先 [boot](boot.md)，再 [start](start.md)。只有挂载目录激活后 `engine.resources` 才有值，纯文本源始终为 `null`。

## createEngine(options) → HostedEngine

传入 `createRuntime` 会选择托管重载。此时由宿主推进剧情，返回对象提供启动、开始、销毁、启动状态和快照订阅。

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `clock` | `Clock` | 定时器，接口同上 |
| `initialStage` | `StageData` | 至少包含 GameVar 与 showText，可含 currentDialogSegments |
| `cloneStage` | `(stage)=>Stage` | 复制舞台，避免计算中途修改已提交画面 |
| `createRuntime` | `(session)=>Runtime` | 返回异步 initialize(task) 与 start()，用 session.commitStage(sceneId?) 提交 |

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
      session.calculation.showText = '列车即将进站。'
      session.commitStage('platform')
    }
  })
})
await hosted.boot()
await hosted.start()
console.log(hosted.getSnapshot().dialog)
await hosted.dispose()
```
