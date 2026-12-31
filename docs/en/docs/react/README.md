---
title: "React · Components and Pixi stage"
description: "Integrate the engine into React 18 with screens, hooks and a Pixi stage."
---

# React · Components and Pixi stage

[Docs home](../README.md)

[Complete example · React entry point](demo.md) includes `index.html` and `src/main.react.tsx` for a playable story with a Pixi stage, branching choices and a return to the title.

Use `@charaorigin/openvn-react` in a React 18 app. This example runs an in-memory script with built-in screens on a Vite page containing `<div id="root"></div>`. For the default template, start with [UI and player development](../guide/development.md).

```tsx
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { createEngine } from '@charaorigin/openvn-engine'
import { GameProvider, GameScreens, createScreenRegistry } from '@charaorigin/openvn-react'
import { defaultPreset, optionalVariants } from '@charaorigin/openvn-react/screens'
import '@charaorigin/openvn-react/styles.css'

const engine = createEngine({
  source: { async readText() { return 'Xia:Get on board.;\nend;' } }
})
const registry = createScreenRegistry()
registry.install(defaultPreset)
registry.install(optionalVariants)
registry.select('textbox', 'classic')
const root = createRoot(document.getElementById('root')!)
flushSync(() => root.render(
  <GameProvider engine={engine} registry={registry} options={{ title: 'The Last Train' }}>
    <GameScreens />
  </GameProvider>
))
void engine.boot().catch(console.error)

export async function close() {
  root.unmount()
  await engine.dispose()
}
```

Standalone examples pass model and actions directly for visual testing. In a game, use the registry to switch variants. For images and weather, see [Pixi](createPixiStage.md) and `src/main.react.tsx`. Mount the stage before startup.

## Integration and layout

- [`LanguageSelector`](LanguageSelector.md) — Language selector
- [`GameProvider`](GameProvider.md) — Provide session, registry and menu state to children
- [`GameScreens`](GameScreens.md) — Compose the default game UI
- [`ScreenSlot`](ScreenSlot.md) — Bind state and actions by slot name
- [`Loading`](Loading.md) — Show startup progress and recovery controls
- [`InputDialog`](InputDialog.md) — Handle script input requests
- [`StageView`](StageView.md) — Manage stage mounting and cleanup
- [`VideoOverlay`](VideoOverlay.md) — Display autoplay video

## Hooks

- [`useGameUI`](useGameUI.md) — Control panels and dialogs
- [`useEngine`](useEngine.md) — Get the current GameSession
- [`useGameSnapshot`](useGameSnapshot.md) — Subscribe to the story view
- [`useBootState`](useBootState.md) — Subscribe to startup state
- [`useLabels`](useLabels.md) — Read localized labels

## Registry and slots

- [`defaultPreset`](defaultPreset.md) — Install default screens
- [`optionalVariants`](optionalVariants.md) — Install optional variants
- [`minimalPreset`](minimalPreset.md) — Install only dialogue and choices
- [`createScreenRegistry`](createScreenRegistry.md) — Create a React screen registry
- [`defaultVariants`](defaultVariants.md) — Inspect fallback variants by slot
- [`registry.install`](registry.install.md) — Install React screens in bulk
- [`registry.register`](registry.register.md) — Register a React screen
- [`registry.select`](registry.select.md) — Switch variants by priority
- [`registry.load`](registry.load.md) — Load screens and styles asynchronously
- [`registry.slot`](registry.slot.md) — Get the interface for one slot
- [`slot.getSnapshot`](slot.getSnapshot.md) — Read the active screen
- [`slot.fallback`](slot.fallback.md) — Get the entry for the built-in default name
- [`slot.has`](slot.has.md) — Check static registrations
- [`slot.subscribe`](slot.subscribe.md) — Watch the active entry
- [`slot.retry`](slot.retry.md) — Retry a failed variant load

## Slot methods

- [`slot.register`](slot.register.md) — Register a component in the current slot
- [`slot.select`](slot.select.md) — Select a variant for the current slot
- [`slot.load`](slot.load.md) — Load a variant asynchronously in the current slot

## UI actions

- [`ui.open`](ui.open.md) — Open a menu panel
- [`ui.close`](ui.close.md) — Close the menu panel
- [`ui.showDialog`](ui.showDialog.md) — Show or dismiss a confirmation dialog
- [`ui.run`](ui.run.md) — Run an action and show errors to the player
- [`ui.report`](ui.report.md) — Display an error in the current player

## Screen components · Title

- [`TitleScreen`](TitleScreen.md) — Default title screen
- [`TitleClassic`](TitleClassic.md) — Classic title screen
- [`TitleEditorialRight`](TitleEditorialRight.md) — Right-aligned title menu

## Screen components · Text box

- [`TextBoxScreen`](TextBoxScreen.md) — Default text box
- [`TextBoxBare`](TextBoxBare.md) — Minimal text box
- [`TextBoxBlack`](TextBoxBlack.md) — Black text box
- [`TextBoxClassic`](TextBoxClassic.md) — Classic text box

## Screen components · Branching choices

- [`ChooseScreen`](ChooseScreen.md) — Default choices
- [`ChooseSleekDark`](ChooseSleekDark.md) — Dark choices
- [`CardChoices`](CardChoices.md) — Numbered cards

## Screen components · Menu navigation

- [`MenuPanelScreen`](MenuPanelScreen.md) — Menu navigation

## Screen components · Bottom control bar

- [`BottomControlPanelScreen`](BottomControlPanelScreen.md) — Bottom control bar

## Screen components · Confirmation dialog

- [`GlobalDialogScreen`](GlobalDialogScreen.md) — Confirmation dialog

## Screen components · Save and load slots

- [`SaveGrid2x5`](SaveGrid2x5.md) — Save grid
- [`SaveListVertical`](SaveListVertical.md) — Vertical save list
- [`SaveSplitPreview`](SaveSplitPreview.md) — Save with split preview
- [`LoadGrid2x5`](LoadGrid2x5.md) — Load grid
- [`LoadListVertical`](LoadListVertical.md) — Vertical load list
- [`LoadSplitPreview`](LoadSplitPreview.md) — Load with split preview

## Screen components · Options sliders

- [`OptionsTabbedClassic`](OptionsTabbedClassic.md) — Classic settings
- [`OptionsSingleScroll`](OptionsSingleScroll.md) — Single-page settings

## Screen components · Dialogue history

- [`BacklogScreen`](BacklogScreen.md) — Dialogue history

## Screen components · Story flowchart

- [`FlowchartDefault`](FlowchartDefault.md) — Story nodes

## Screen components · Gallery

- [`ExtraGalleryClassic`](ExtraGalleryClassic.md) — Gallery
- [`ExtraSplitTabs`](ExtraSplitTabs.md) — Separate CG and BGM tabs

## Pixi stage

- [`stage.mount`](stage.mount.md) — Mount the stage
- [`stage.driver.commit`](stage.driver.commit.md) — Commit the stage view
- [`stage.driver.start`](stage.driver.start.md) — Start a stage effect
- [`stage.driver.dispose`](stage.driver.dispose.md) — Permanently dispose of the stage
- [`stage.showTitle`](stage.showTitle.md) — Load the title background
- [`stage.clearTitle`](stage.clearTitle.md) — Remove the title background
- [`stage.thumbnail`](stage.thumbnail.md) — Capture a save thumbnail
- [`createPixiStage`](createPixiStage.md) — Create a Pixi stage for images and weather
