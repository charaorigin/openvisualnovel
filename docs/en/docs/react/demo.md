---
title: "Complete example · React entry point"
description: "Connect React 18, the Pixi stage and built-in screens in index.html and src/main.react.tsx to play a story with two endings."
---

# Complete example · React entry point

[Docs home](../README.md) · [Back to this chapter](README.md)

*The Last Ferry* uses [GameScreens](GameScreens.md) for the title, dialogue and choices, and [StageView](StageView.md) to mount the Pixi stage in React 18. Compare the [HTML entry point](../ui/demo.md) to see how to bind the same story to the DOM by hand.

Follow the [quick start](../guide/quick-start.md) to install the OpenVN CLI, then create a fresh project.

```sh
openvn init react-demo
cd react-demo
openvn install
```

Replace the two files below in the new project. Keep the starter image at `public/game/background/pier.webp`. Edit `story` in the entry point to change the dialogue.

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
Xia:The last ferry is leaving. Are you coming?;
choose:Board the ferry:sail|Stay on the pier:stay -next;
label:sail;
:As we pulled away, Xia gave me the window seat.;
end;
label:stay;
:At dawn, I met her as she stepped off the first ferry back.;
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
      <h2>The End</h2>
      <button onClick={() => location.reload()}>Back to title</button>
    </section>
  )
}

const root = createRoot(document.getElementById('root')!)
flushSync(() => {
  root.render(
    <GameProvider
      engine={engine}
      registry={registry}
      options={{ title: document.title, language: 'en', panels: ['save', 'load', 'backlog'] }}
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

## Run and verify

```sh
openvn typecheck
openvn dev
```

Open the URL printed in the terminal, usually [http://127.0.0.1:3000/](http://127.0.0.1:3000/). Click **Start**, then click Xia’s line on the pier. Choose **Board the ferry** for the window seat or **Stay on the pier** for the reunion at dawn. Click the last line to reach the ending, then **Back to title** to try the other route.

## How the entry point works

- `flushSync` mounts [StageView](StageView.md) before [engine.boot()](../engine/boot.md). Once the title appears, the Start button in `GameScreens` calls [engine.start()](../engine/start.md).
- This story has one scene, so `readText` returns the script directly. The stage uses a static image URL that needs no cleanup. For packed assets, connect a resource catalog as shown in [createPixiStage](createPixiStage.md).
- [useGameSnapshot](useGameSnapshot.md) shows the ending when the story reaches `ended`. Returning to the title reloads the page and clears the default in-memory saves. Use [indexedStorage](../engine/indexedStorage.md) to keep saves across reloads.
