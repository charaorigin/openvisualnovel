---
title: "完整示例 · React 入口"
description: "用 index.html 和 src/main.react.tsx 接入 React 18、Pixi 舞台和内置屏幕，运行带两个结局的短篇故事。"
---

# 完整示例 · React 入口

[文档首页](../README.md) · [返回本章](README.md)

《最后一班船》使用 React 18 的 [GameScreens](GameScreens.md) 显示标题、对白和选项，用 [StageView](StageView.md) 挂载 Pixi 舞台。想看同一段剧本如何手动绑定到 DOM，可以对照 [HTML 入口](../ui/demo.md)。

先按[快速启动](../guide/quick-start.md)安装 OpenVN CLI，然后在空闲目录中新建示例项目。

```sh
openvn init react-demo
cd react-demo
openvn install
```

在新项目中替换下列两个文件，保留模板自带的 `public/game/background/pier.webp`。剧本直接写在入口里，修改 `story` 即可更换对白。

## `index.html`

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>最后一班船</title>
    <style>
      body { margin: 0; background: #101d38; color: white; }
      #root { height: 100dvh; }
      .ending { position: absolute; inset: 0; display: grid; place-content: center;
        text-align: center; background: #101d38cc; }
    </style>
  </head>
  <body>
    <main id="root"></main>
    <script type="module" src="/src/main.react.tsx"></script>
  </body>
</html>
```

## `src/main.react.tsx`

```tsx
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { createEngine } from '@charaorigin/openvn-engine'
import {
  GameProvider, GameScreens, StageView, createScreenRegistry, useGameSnapshot
} from '@charaorigin/openvn-react'
import { createPixiStage } from '@charaorigin/openvn-react/pixi'
import { defaultPreset } from '@charaorigin/openvn-react/screens'
import '@charaorigin/openvn-react/styles.css'

const story = `changeBg:pier.webp -next;
夏:最后一班船要开了。你走吗？;
choose:上船:sail|留下:stay -next;
label:sail;
:船离了岸，夏把靠窗的座位让给了我。;
end;
label:stay;
:我在码头等到天亮，接到了第一班船上的她。;
end;`

const stage = createPixiStage(() => ({
  acquireUrl(id) {
    return { url: './game/' + id, release() {} }
  }
}))
const engine = createEngine({
  source: { async readText() { return story } },
  stage: stage.driver,
  thumbnail: stage.thumbnail
})
const registry = createScreenRegistry()
registry.install(defaultPreset)

function Ending() {
  const view = useGameSnapshot()
  if (view.phase !== 'ended') return null
  return (
    <section className="ending">
      <h2>故事结束</h2>
      <button onClick={() => location.reload()}>返回标题</button>
    </section>
  )
}

const root = createRoot(document.getElementById('root')!)
flushSync(() => {
  root.render(
    <GameProvider
      engine={engine}
      registry={registry}
      options={{ title: document.title, language: 'zh-CN', panels: ['save', 'load', 'backlog'] }}
    >
      <StageView stage={stage} />
      <GameScreens />
      <Ending />
    </GameProvider>
  )
})
void engine.boot().catch(console.error)

function dispose() {
  window.removeEventListener('pagehide', onHide)
  root.unmount()
  void engine.dispose()
}
function onHide(event: PageTransitionEvent) {
  if (!event.persisted) dispose()
}
window.addEventListener('pagehide', onHide)
import.meta.hot?.dispose(dispose)
```

## 运行与验证

```sh
openvn typecheck
openvn dev
```

打开终端给出的地址，默认是 [http://127.0.0.1:3000/](http://127.0.0.1:3000/)。点击「开始游戏」，在码头背景上点击夏的对白。选择「上船」会读到靠窗的座位，选择「留下」会在天亮时重逢。再点一次对白进入结局，点击「返回标题」可以试另一条路线。

## 接入要点

- `flushSync` 确保 [StageView](StageView.md) 在 [engine.boot()](../engine/boot.md) 前挂载。启动完成后，标题按钮通过 `GameScreens` 调用 [engine.start()](../engine/start.md)。
- 本例只有一个场景，`readText` 直接返回剧本。舞台从静态地址加载背景，普通图片 URL 无需释放。使用分包资源时，按 [createPixiStage](createPixiStage.md) 接入资源目录。
- [useGameSnapshot](useGameSnapshot.md) 让结局页随剧情阶段更新。返回标题会刷新页面，默认的内存存档也会清空。需要保留存档时可接入 [indexedStorage](../engine/indexedStorage.md)。
