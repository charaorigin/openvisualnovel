# @charaorigin/openvn-template

`@charaorigin/openvn-template` 提供 React + Pixi 网页运行目录和 Node 资源定位接口。开发环境使用 Node 24，安装工作区后运行 `npm run dev --workspace ./packages/openvn`。

模板从 `@charaorigin/openvn-react/pixi` 创建舞台，通过 `StageView` 与玩家界面一起挂载。React 包负责画布和纹理，模板负责会话装配、音视频和宿主接入。

标准发布有两种玩家交付方式。`web` 是常规静态网站，分包放在同一输出目录。`single-html` 把 React 播放器打入一个 HTML 文件，游戏资源分包仍通过 HTTPS 清单地址下载。完整构建约定见仓库根目录的 Builder 文档和 `docs_local/refactor/dev/03-openvn.md`。

兼容用法仍允许通过 Node ESM 复制预构建运行目录，再将 `game/` 放入站点目录。这个运行目录使用松散文件模式，并从 `game/config.txt` 和 `game/scene/start.txt` 启动。作品模板与播放器都使用 React。

```js
import { cp } from 'node:fs/promises'
import { getRuntimeDir, getEngineManifestPath } from '@charaorigin/openvn-template'

const site = 'site'
console.log(getEngineManifestPath())
await cp(getRuntimeDir(), site, { recursive: true })
await cp('game', site + '/game', { recursive: true })
```
