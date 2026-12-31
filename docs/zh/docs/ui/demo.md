---
title: "完整示例 · HTML 入口"
description: "在一个 index.html 中挂载 DOM 舞台，订阅引擎快照，驱动标题、对白、选项和结局。"
---

# 完整示例 · HTML 入口

[文档首页](../README.md) · [返回本章](README.md)

《最后一班船》只用原生 DOM 和 JavaScript。页面通过 [mountSlot](mountSlot.md) 挂载标题、对白和选项，用 [createDomStage](createDomStage.md) 显示码头背景。同一段故事也有 [React 入口](../react/demo.md)。

先按[快速启动](../guide/quick-start.md)安装 OpenVN CLI，然后在空闲目录中新建示例项目。

```sh
openvn init html-demo
cd html-demo
openvn install
```

用下面的代码替换新项目根目录的 `index.html`，保留模板自带的 `public/game/background/pier.webp`。这个入口不加载 `src/main.react.tsx`。包名和 CSS 导入由 CLI 的 Vite 开发服务器解析，请通过 `openvn dev` 访问。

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
      #game { position: relative; isolation: isolate; height: 100dvh;
        display: flex; flex-direction: column; justify-content: safe end; overflow: auto; }
      #stage { position: absolute; inset: 0; z-index: -1; }
      #title:not(:empty), #choices:not(:empty), #ending { margin: auto; text-align: center; }
      #error { position: absolute; top: 0; background: #691c22; }
    </style>
  </head>
  <body>
    <main id="game" data-openvn>
      <div id="stage"></div>
      <div id="title"></div>
      <div id="choices"></div>
      <div id="textbox"></div>
      <section id="ending" hidden>
        <h2>故事结束</h2>
        <button id="restart">返回标题</button>
      </section>
      <div id="error" role="alert"></div>
    </main>

    <script type="module">
      import { createEngine } from '@charaorigin/openvn-engine'
      import { createRegistry, defaultPreset, mountSlot } from '@charaorigin/openvn-ui'
      import { createDomStage } from '@charaorigin/openvn-ui/stage'
      import '@charaorigin/openvn-ui/styles.css'

      const story = [
        'changeBg:pier.webp -next;',
        '夏:最后一班船要开了。你走吗？;',
        'choose:上船:sail|留下:stay -next;',
        'label:sail;',
        ':船离了岸，夏把靠窗的座位让给了我。;',
        'end;',
        'label:stay;',
        ':我在码头等到天亮，接到了第一班船上的她。;',
        'end;',
      ].join('\n')

      const byId = id => document.getElementById(id)
      const language = document.documentElement.lang
      const stage = createDomStage(() => ({
        acquireUrl(id) {
          return { url: './game/' + id, release() {} }
        }
      }))
      stage.mount(byId('stage'))
      const engine = createEngine({
        source: { async readText() { return story } },
        stage: stage.driver
      })

      function report(error) {
        byId('error').textContent = String(error)
      }
      const registry = createRegistry(defaultPreset)
      const title = mountSlot(byId('title'), registry, 'title', {
        start: () => engine.start().catch(report)
      })
      const textbox = mountSlot(byId('textbox'), registry, 'textbox', {
        advance: engine.advance
      })
      const choices = mountSlot(byId('choices'), registry, 'choose', {
        choose: engine.choose
      })
      byId('restart').onclick = () => location.reload()

      function render() {
        const view = engine.getSnapshot()
        if (view.error) report(view.error)
        byId('ending').hidden = view.phase !== 'ended'
        title.update(view.phase === 'title' ? {
          language, title: document.title, panels: [], canContinue: false
        } : null).catch(report)
        textbox.update(view.phase === 'playing' ? {
          language,
          dialogId: view.sceneId + ':' + view.sentenceId,
          speaker: view.stage?.showName,
          segments: view.dialog,
          isRead: view.isRead,
          blocked: Boolean(view.choice || view.busy || view.error)
        } : null).catch(report)
        choices.update(view.choice ? { ...view.choice, language } : null).catch(report)
      }

      const unsubscribe = engine.subscribe(render)
      engine.boot().catch(report)

      window.addEventListener('pagehide', event => {
        if (event.persisted) return
        unsubscribe()
        title.destroy()
        textbox.destroy()
        choices.destroy()
        engine.dispose().catch(console.error)
      })
    </script>
  </body>
</html>
```

## 运行与验证

```sh
openvn dev
```

打开终端给出的地址，默认是 [http://127.0.0.1:3000/](http://127.0.0.1:3000/)。点击「开始游戏」，在码头背景上点击夏的对白。选择「上船」会读到靠窗的座位，选择「留下」会在天亮时重逢。再点一次对白进入结局，点击「返回标题」可以试另一条路线。

## 快照与操作

- 先挂载舞台并[订阅剧情](../engine/subscribe.md)，再调用 [engine.boot()](../engine/boot.md)。进入 `title` 后，开始按钮调用 [engine.start()](../engine/start.md)。
- 出现选项时，`blocked` 暂停对白点击。选择插槽把本次请求的 `requestId` 和选项的 `id` 传给 [engine.choose](../engine/choose.md)。选完后用 [update(null)](slot.update.md) 清空选项，下次仍能复用插槽。
- 页面离开且不进入往返缓存时，取消订阅并[销毁插槽](slot.destroy.md)。[engine.dispose()](../engine/dispose.md) 会一并释放舞台驱动。
