# @charaorigin/openvn-engine

[公共入口](src/index.ts)提供剧情会话、存储和资源协议。[浏览器入口](src/browser/index.ts)提供 Fetch、原生 gzip、IndexedDB 和 Blob URL。传入 `source` 创建独立剧情会话。已有宿主传入 `createRuntime` 时只使用兼容会话。

## 可配置的剧本语言

作品通过 `languages` 提供有序列表。每项有唯一的 `code`、界面显示的 `label` 和可选的 `sceneDir`。目录相对 `scene/`，不可使用父目录。建议用 BCP 47 语言标记作为代码。未指定初始 `language` 时使用第一项。没有语言配置时保留原来的单语读取方式。

```js
const engine = createEngine({
  source,
  languages: [
    { code: 'zh-CN', label: '简体中文' },
    { code: 'en', label: 'English', sceneDir: 'en' },
  ],
  language: 'zh-CN',
})
await engine.boot()
await engine.setLanguage('en')
console.log(engine.languages, engine.getSnapshot().language)
```

上例中 `start.txt` 对应 `scene/start.txt` 和 `scene/en/start.txt`。场景跳转、调用和存档只使用逻辑名称 `start.txt`。请保持各语言脚本的语句顺序、控制参数、变量名、标签和选项目标一致。只翻译对白、说话人、选项文字和输入提示。

在标题或剧情中调用 `await engine.setLanguage(code)`。引擎读取目标 TXT，检查当前场景的命令顺序、标签和跳转目标，按原位置更新对白和等待中的请求。请用新快照中的请求 ID 提交选择或输入。遇到未知语言、文件缺失或结构不匹配时，调用失败并保留原会话。切换场景期间请等待 `engine.idle()`。

存档和回看记录保留保存时的摘要。读档和回退使用当前语言还原对应对白。语言偏好由宿主保存，在下次创建会话时传入。

## 验证

在仓库根目录安装工作区依赖后执行以下命令。若 Parser 尚未构建，Engine 的 prebuild 会先构建这个运行时依赖。测试剧本、旧档、打包样本和本机 HTTP 服务都在 [test](test/) 内。浏览器测试优先启动 Playwright 的 Chromium，未安装时使用系统 Chrome。

```powershell
npm run test --workspace ./packages/engine
npm run typecheck --workspace ./packages/engine
npm run test:browser --workspace ./packages/engine
```

构建生成 `dist/index.js`、`dist/browser/index.js` 和对应的类型声明。核心入口的类型检查仅使用 ES2020 标准库。

## 可订阅的最小会话

在本包内用 Node ESM 运行以下示例。游戏快照和启动快照均提供绑定好的 `getSnapshot`、`subscribe`。前端可以直接传给外部状态订阅接口。

```js
import { readFile } from 'node:fs/promises'
import { createEngine } from '@charaorigin/openvn-engine'

const engine = createEngine({
  source: {
    readText(id) {
      const file = id.replace(/^scene\//, '')
      return readFile('./test/fixtures/branch/' + file, 'utf8')
    }
  }
})

const stop = engine.subscribe(() => console.log(engine.getSnapshot()))
try {
  await engine.boot()
  await engine.start()
  engine.advance()
  await engine.save(0)
  const first = engine.getSnapshot().choice
  engine.choose(first.requestId, '1')
  await engine.load(0)
  const restored = engine.getSnapshot().choice
  engine.choose(restored.requestId, '2')
  await engine.idle()
} finally {
  stop()
  await engine.dispose()
}
```

下面截取 [start.txt](test/fixtures/branch/start.txt) 两次提交的快照字段。请求 ID 由引擎分配，示例中的值只用于演示。读档会分配新 ID，旧按钮和重复提交返回 `false`。

```json
[
  {
    "phase": "playing",
    "sceneId": "start.txt",
    "dialog": ["山那边亮起一盏灯。"],
    "choice": {
      "requestId": "1",
      "label": "",
      "options": [
        { "id": "1", "text": "用手电回应", "disabled": false },
        { "id": "2", "text": "去山坡上找她", "disabled": false }
      ]
    }
  },
  {
    "phase": "playing",
    "sceneId": "start.txt",
    "dialog": ["我照着节奏闪了四下。对面又亮了两下。这回我读懂了，“到家了”。"],
    "choice": null
  }
]
```

- 跨场景期间 `busy` 为真。读取失败会保留已显示的画面，使用 `retryScene()` 重新读取目标。`idle()` 等待场景切换和后台存储，演出仍按时钟与驱动回调推进。
- `submitInput(requestId, value)` 提交输入。手动、自动和快进都会等待选择与输入。默认文字立即显示，`textDelay` 指定每个 Unicode 码点的毫秒数。
- [舞台与媒体接口](src/ports/stage.ts)由宿主实现。引擎提交可序列化的舞台状态，依次启动演出、应用效果并处理首句解锁。驱动可返回清理函数，视频结束时调用完成回调。渲染、实际播放和 Steam 接入由宿主负责。
- 默认使用会话内存存储。传入 `storage` 可跨会话保留档位。存储键依次采用显式 `gameKey`、配置的 `Game_key`、资源来源的作品 ID，均缺省时用 `openvn`。普通档、快存、流程图节点和玩家设置分开管理。

## 浏览器启动与重试

```js
import { createEngine } from '@charaorigin/openvn-engine'
import { createBrowserResources, indexedStorage } from '@charaorigin/openvn-engine/browser'

const engine = createEngine({
  source: createBrowserResources({
    manifestUrl: './manifest.json',
    gameId: 'harbor'
  }),
  storage: indexedStorage()
})

const boot = engine.bootState
const stop = boot.subscribe(() => console.log(boot.getSnapshot()))
try {
  await engine.boot()
} catch (error) {
  if (!boot.getSnapshot().error?.retryable) {
    throw error
  }
  await boot.retry()
}

if (boot.getSnapshot().phase === 'ready') {
  // 由标题页的开始按钮调用 engine.start()
}
// 页面卸载时调用 stop() 并等待 engine.dispose()
```

默认按 `all` 准备全部包，两个下载任务共享一个解压队列。清单地址使用 HTTPS，本机测试允许 HTTP。入口默认是 `scene/start.txt`，清单含 `config.txt` 时自动读取。需要标题素材的宿主可先挂载隐藏容器，在 `prepareTitle(catalog, task)` 中准备素材。只有准备完成才切换活动索引并发布标题与 `ready`。进度达到 100% 时解压可能仍在进行。

通过 `engine.resources` 读取文本、JSON 或申请 URL。每次 `acquireUrl(id)` 都对应一次 `release()`。存档保留逻辑 ID。当前支持加载完毕后离线游玩，重新启动仍需获取清单。

## 命令覆盖表

`next` 为解析器默认值。选择、输入、场景转移和结束有独立的控制规则。16 和 18 是保留编号。运行时在[注册命令](src/runtime/commands.ts)时核对解析器配置。表中测试对应 [commands](test/unit/commands.test.ts)、[advance](test/unit/advance.test.ts)、[choices](test/unit/choices.test.ts)、[branch](test/integration/branch.test.ts) 和 [restore](test/integration/restore.test.ts)。commands 检查命令分发及默认推进，具体画面和音频效果由宿主验收。

| 编号 | 命令 | next | 引擎行为 | 测试 |
| --- | --- | --- | --- | --- |
| 0 | `say` | 否 | 更新说话人和对白分段，按配置打字 | advance |
| 1 | `changeBg` | 否 | 存背景逻辑 ID | commands |
| 2 | `changeFigure` | 否 | 按位置或 ID 更新立绘层 | commands |
| 3 | `bgm` | 是 | 保存音轨和音量，交媒体驱动播放 | commands |
| 4 | `playVideo` | 否 | 媒体驱动完成或允许的跳过操作触发继续 | advance |
| 5 | `pixiPerform` | 是 | 按 ID 登记粒子演出 | commands |
| 6 | `pixiInit` | 是 | 清除已登记的粒子层 | commands |
| 7 | `intro` | 否 | 交舞台驱动演出 | commands |
| 8 | `miniAvatar` | 是 | 保存头像 ID | commands |
| 9 | `changeScene` | 否 | 目标可读后再切换场景 | commands |
| 10 | `choose` | 否 | 公开选项并等待一次有效提交 | choices |
| 11 | `end` | 否 | 停止自动推进并发布结束状态 | branch |
| 12 | `setComplexAnimation` | 否 | 记录目标的复合动画 | commands |
| 13 | `setFilter` | 否 | 记录目标滤镜 | commands |
| 14 | `label` | 是 | 标记跳转位置 | branch |
| 15 | `jumpLabel` | 否 | 转到同一场景的目标标签 | branch |
| 17 | `setVar` | 是 | 写入当前局、局部或全局变量 | restore |
| 19 | `callScene` | 否 | 保存返回地址和局部变量，最多 64 层 | branch |
| 20 | `showVars` | 否 | 将当前变量显示在文本框 | commands |
| 21 | `unlockCg` | 是 | 解锁图片鉴赏 | restore |
| 22 | `unlockBgm` | 是 | 解锁音乐鉴赏 | commands |
| 23 | `filmMode` | 是 | 更新电影模式 | commands |
| 24 | `setTextbox` | 否 | 更新文本框可见性 | commands |
| 25 | `setAnimation` | 否 | 记录目标动画 | commands |
| 26 | `playEffect` | 是 | 交媒体驱动播放音效 | commands |
| 27 | `setTempAnimation` | 否 | 记录临时动画，读档不重放相对位移 | commands |
| 28 | `__commment` | 是 | 跳过注释，保留原拼写 | commands |
| 29 | `setTransform` | 否 | 记录变换意图 | commands |
| 30 | `setTransition` | 是 | 记录转场意图 | commands |
| 31 | `getUserInput` | 否 | 等待输入并校验规则 | choices |
| 32 | `applyStyle` | 是 | 记录目标样式 | commands |
| 33 | `wait` | 否 | 计时结束或允许的点击触发继续 | advance |
| 34 | `callSteam` | 是 | 向宿主发送平台调用意图 | commands |
| 35 | `return` | 否 | 恢复父帧，可写回返回值 | branch |
| 36 | `changeFigureDiff` | 否 | 更新指定立绘差分意图 | commands |
| 37 | `character` | 否 | 记录角色定义 | commands |
