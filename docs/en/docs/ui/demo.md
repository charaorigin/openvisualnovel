---
title: "Complete example · HTML entry point"
description: "Mount a DOM stage and use engine snapshots to drive the title, dialogue, choices and ending in a single index.html."
---

# Complete example · HTML entry point

[Docs home](../README.md) · [Back to this chapter](README.md)

*The Last Ferry* uses the DOM and plain JavaScript. The page uses [mountSlot](mountSlot.md) for the title, dialogue and choices, and [createDomStage](createDomStage.md) for the pier background. The same story also has a [React entry point](../react/demo.md).

Follow the [quick start](../guide/quick-start.md) to install the OpenVN CLI, then create a fresh project.

```sh
openvn init html-demo
cd html-demo
openvn install
```

Replace `index.html` at the root of the new project. Keep the starter image at `public/game/background/pier.webp`. This page does not load `src/main.react.tsx`. Use `openvn dev` so the CLI’s Vite server can resolve package names and CSS imports.

## `index.html`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>The Last Ferry</title>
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
        <h2>The End</h2>
        <button id="restart">Back to title</button>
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
        'Xia:The last ferry is leaving. Are you coming?;',
        'choose:Board the ferry:sail|Stay on the pier:stay -next;',
        'label:sail;',
        ':As we pulled away, Xia gave me the window seat.;',
        'end;',
        'label:stay;',
        ':At dawn, I met her as she stepped off the first ferry back.;',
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

## Run and verify

```sh
openvn dev
```

Open the URL printed in the terminal, usually [http://127.0.0.1:3000/](http://127.0.0.1:3000/). Click **Start**, then click Xia’s line on the pier. Choose **Board the ferry** for the window seat or **Stay on the pier** for the reunion at dawn. Click the last line to reach the ending, then **Back to title** to try the other route.

## Snapshots and actions

- Mount the stage and [subscribe to the story](../engine/subscribe.md) before calling [engine.boot()](../engine/boot.md). In the `title` phase, the Start button calls [engine.start()](../engine/start.md).
- While choices are visible, `blocked` disables the text box. The choice slot passes the current `requestId` and option `id` to [engine.choose](../engine/choose.md). Calling [update(null)](slot.update.md) clears the options and keeps the slot available for the next choice.
- When the page leaves without entering the back/forward cache, unsubscribe and [destroy the slots](slot.destroy.md). [engine.dispose()](../engine/dispose.md) also releases the stage driver.
