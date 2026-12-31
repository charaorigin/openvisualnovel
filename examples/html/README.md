# 纯 HTML 示例 · 灯塔来信

离岛十年后，你回到故乡拆掉邮局招牌，却发现二十七封写给今天的信。邮差林汐、修船师乔杉、厨师阿禾和年轻的守塔人沈屿，都在等你兑现当年的约定。

三个主场景，四个结局。每条中文路线有 89–93 段对白和旁白，约 2,300–2,600 字，按每分钟 450–500 字估算约 5 分钟，实际时长取决于阅读和选择速度。剧情在 [game/scene](game/scene/) 中，UI 绑定与主题在 [index.html](index.html) 中。本目录自带引擎、原生 UI 和资源包。

## 启动

在 **`html` 目录**（与 `index.html` 同级）打开终端，执行以下命令。推荐使用 Node.js 24，无需安装 npm 依赖或编译引擎。

```powershell
node server.mjs --static
```

打开 [http://127.0.0.1:4173/](http://127.0.0.1:4173/)。如需改端口，先设置 `$env:PORT = 4174`。使用 Ctrl+C 结束服务。页面使用 ES 模块、Fetch、Web Crypto 和 IndexedDB，请用本地 HTTP 地址或 HTTPS 访问，不要双击打开 HTML。

换到其他机器时，复制整个 `html` 文件夹，在复制后的目录中执行同一条命令即可。

如果希望双击打开离线版，可在已安装构建依赖的仓库根目录运行以下命令。Builder 使用这里的 `game/` 数据和 React + Pixi 默认界面，原生 HTML 示例的自定义界面仍由上面的服务器命令启动。

```powershell
node packages/builder/bin/openvn-builder.mjs build --target web --static-js --game-dir examples/html/game
```

在构建报告的 `output` 目录打开 `web/index.html`，分发时保留同级的 `content/` 或直接分享 `web.zip`。

## 阅读与操作

1. 看 [index.html](index.html) 底部的模块脚本。先挂载舞台并创建引擎，再订阅启动状态和剧情快照，最后调用 `engine.boot()`。
2. 点击「开始游戏」。点击对白、空白背景或右箭头补全文字，再点一次前进。左箭头可回到上一句并替换后续进度。桌面端对白栏默认宽度为 80%，可用 `--ovn-textbox-width` 调整。移动端使用全宽，长句自动换行。竖屏时箭头分列底部两侧，横屏时并排显示在左下角。焦点在页面空白处时也可以按 Enter 或空格。
3. 右上角齿轮可调整对白字号。点击右上角菜单，再点「保存」选择档位，看到保存成功提示后关闭面板。每页提供 6 个档位，覆盖已有存档需要确认。标题页、剧情中和结局都可以点「读取」选择存档，刷新后点「继续游戏」会载入最近一次保存的进度。
4. 「自动」和「快进」互斥，遇到选择会等待玩家作答。打开保存、读取或其他面板会停止自动推进。「快存」用独立档位，普通存档不受影响。
5. 「回看」可点选对白回溯。「章节」可跳回已经到达的场景入口。两者都会替换当前进度，想保留分支时请先保存。「回忆鉴赏」可预览已解锁的结局 CG。
6. 在网络面板查看 `manifest.json` 和 `.pack`。WebP 资源使用原始包，文本等资源使用 gzip 包。引擎校验并挂载资源，之后会复用有效缓存。已就绪的会话能离线玩完，刷新仍需要获取清单。

## 剧情与接口测试

| 环节 | 操作和预期 | 对应能力 |
| --- | --- | --- |
| 渡船码头 | 闪手电或折纸船，灯室的重逢对白随之变化 | `setVar`、`jumpLabel -when`、`changeScene` |
| 旧邮局 | 窗框、抽屉、食谱任选两处，已查项消失，计数更新 | 条件选项、变量插值、双立绘替换 |
| 灯塔灯室 | 发出灯号，首次失败可重试，第二次失误仍能继续 | `callScene`、局部变量、`return`、禁用选项 |
| 结局与鉴赏 | 四条路线各解锁一幅插画，再次进入不会重复计数 | `unlockCg`、`getPlayerData`、`createExtra`、资源 URL 释放 |
| 回看与章节 | 选择旧对白或章节重走分支 | `createBacklog`、`rewind`、`createFlowchart`、`loadNode` |
| 播放与快存 | 在灯号第二次尝试前快存，答错后快读重试 | `createBottomControlPanel`、`setAuto`、`setFast`、`quickSave`、`quickLoad` |

<details>
<summary>四个结局的触发方法（含剧透）</summary>

1. **再热一碗** —— 选择留下吃面。调查食谱会替换一段对白。
2. **下次还要回来** —— 给下一次远行写信。
3. **第五十五级** —— 为沈屿画明信片。
4. **整座岛的回信** —— 在旧邮局打开蓝戳抽屉取得投递图，灯室选择「长 · 短 · 短 · 长」，再选连夜送信。第二次尝试答对也有效。

</details>

在本目录运行 `node test-story.mjs`，用随示例提供的引擎直接读取剧本源文件。测试按语言遍历码头选择、两次调查的顺序、全部灯号尝试和可达结局，每种语言 276 条路线。要检查实际发布包，请重新构建后再启动静态服务。

## 语言选择

语言选择器仅在首页右上角显示。选择「简体中文」或「English」后，界面、对白、角色名和分支选项都会使用所选语言。页面只在 localStorage 记住语言偏好。两种语言共用存档，档位摘要保留保存时的原文，读档后按当前语言继续。

可用语言来自 [index.html](index.html) 内的 `languages` 配置，第一项为默认语言。引擎和选择器共用这份配置。

```js
const languages = [
  { code: 'zh-CN', label: '简体中文' },
  { code: 'en', label: 'English', sceneDir: 'en' },
]
```

增加语言时，在列表中填写代码、名称和剧本目录，在 `messages` 中添加对应的页面文案。通过 `messages[code].labels` 可覆盖组件的按钮文字。剧本放在 `game/scene/<sceneDir>/`，场景文件名、语句顺序、变量、标签和分支目标与原版保持一致。更改剧本后要重新生成资源包。

在带有构建依赖的源码仓库中，可在当前 `html` 目录运行 `node server.mjs --build` 更新浏览器模块和资源包。独立运行仍只需 `node server.mjs --static`。

## 存档

页面通过引擎的 `save(slot)`、`listSaves()` 和 `load(slot)` 写入、列出和恢复进度。界面上的 01 对应引擎档位 0。新存档包含 DOM 舞台缩略图、对白和保存时间。新版剧本改变了场景与行号，使用独立存档键 `openvn-html-lighthouse-v2`，不会覆盖或读取旧版存档。

存档由引擎的 `indexedStorage()` 保存在当前浏览器的 IndexedDB 中。请使用同一浏览器、地址和端口访问。切换域名、端口或浏览器配置会使用不同的存储空间。清除站点数据会删除本地存档。

## 项目文件

| 路径 | 用途 |
| --- | --- |
| [game/config.txt](game/config.txt) | 作品名、存档键、标题背景 |
| [game/scene/start.txt](game/scene/start.txt) | 中文剧本 |
| [game/scene/en/start.txt](game/scene/en/start.txt) | 英文剧本 |
| [game/scene/post.txt](game/scene/post.txt) | 自由调查与线索 |
| [game/scene/tower.txt](game/scene/tower.txt)、[signal.txt](game/scene/signal.txt) | 灯室、灯号子场景与结局入口 |
| [game/background/](game/background/) | 码头、邮局、灯室背景与四幅结局 CG |
| [game/figure/](game/figure/) | 四位年轻角色的透明立绘 |
| [server.mjs](server.mjs) | 用 Node.js 内置模块启动本地静态服务 |
| [lib/](lib/) | 浏览器直接加载的引擎、原生 UI 和样式 |
| [content/manifest.json](content/manifest.json) | 作品 ID、版本、包路径、校验值和文件偏移量 |

修改 `index.html` 后刷新页面即可。静态服务直接读取 `content/` 中的清单和压缩包，不会自动打包 `game/` 中的源文件。替换作品时，请同时更新清单、对应的 `.pack` 文件和页面中的 `gameId`，然后重启服务。
