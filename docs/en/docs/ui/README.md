---
title: "UI · Native DOM components"
description: "Use native DOM components, slots, save controllers and the stage."
---

# UI · Native DOM components

[Docs home](../README.md)

[Complete example · HTML entry point](demo.md) connects the DOM stage, title, dialogue, branching choices and ending in one `index.html`.

Import `@charaorigin/openvn-ui/styles.css` for default styles in a CLI project.

Start with the choice example in [mountSlot](mountSlot.md). To create a component directly, supply a container and callbacks, render with `update(model)` and unmount with `destroy()`. Slot updates return a Promise. Built-in components update synchronously. Pass `view.choice` to the choice slot and clear it with null when finished. Use a separate registry for each game on the page.

## Native screens

- [`createTitle`](createTitle.md) — Title
- [`createTextbox`](createTextbox.md) — Text box
- [`createChoices`](createChoices.md) — Branching choices
- [`createMenuPanel`](createMenuPanel.md) — Menu navigation
- [`createBottomControlPanel`](createBottomControlPanel.md) — Bottom control bar
- [`createGlobalDialog`](createGlobalDialog.md) — Confirmation dialog
- [`createSaveSlots`](createSaveSlots.md) — Save and load slots
- [`createOptions`](createOptions.md) — Options sliders
- [`createBacklog`](createBacklog.md) — Dialogue history
- [`createFlowchart`](createFlowchart.md) — Story flowchart
- [`createExtra`](createExtra.md) — Gallery

## Registry and slots

- [`createRegistry`](createRegistry.md) — Create an isolated DOM component registry
- [`mountSlot`](mountSlot.md) — Mount a registered screen in a container
- [`registry.register`](registry.register.md) — Register or replace a screen factory
- [`registry.install`](registry.install.md) — Install variants in bulk
- [`registry.select`](registry.select.md) — Select a variant for future updates
- [`registry.resolve`](registry.resolve.md) — Look up a factory without changing selection
- [`slot.update`](slot.update.md) — Update, switch or temporarily clear a slot
- [`slot.destroy`](slot.destroy.md) — Permanently unmount a slot
- [`defaultPreset`](defaultPreset.md) — Install default screens
- [`optionalVariants`](optionalVariants.md) — Install optional variants

## Loading, input and saves

- [`createLanguageSelector`](createLanguageSelector.md) — Language selector
- [`createLoading`](createLoading.md) — Show download progress and retry controls
- [`createInputDialog`](createInputDialog.md) — Show text input with synchronous validation
- [`createSaveController`](createSaveController.md) — Manage asynchronous saves, loads and pagination
- [`controller.selectPage`](controller.selectPage.md) — Request a page
- [`controller.selectSlot`](controller.selectSlot.md) — Select a slot on the current page
- [`controller.destroy`](controller.destroy.md) — Stop controller updates

## DOM stage

- [`createDomStage`](createDomStage.md) — Create a DOM stage without React
- [`stage.mount`](stage.mount.md) — Mount the stage
- [`stage.driver.commit`](stage.driver.commit.md) — Commit the stage view
- [`stage.driver.start`](stage.driver.start.md) — Start a stage effect
- [`stage.driver.dispose`](stage.driver.dispose.md) — Permanently dispose of the stage
- [`stage.showTitle`](stage.showTitle.md) — Load the title background
- [`stage.clearTitle`](stage.clearTitle.md) — Remove the title background
- [`stage.thumbnail`](stage.thumbnail.md) — Capture a save thumbnail
- [`stage.skip`](stage.skip.md) — Finish the current image transition
