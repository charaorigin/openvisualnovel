---
title: "Engine · Story and saves"
description: "Create sessions, read snapshots, advance the story and manage saves and assets."
---

# Engine · Story and saves

[Docs home](../README.md)

This reference covers embedding the story engine in an app. To work with the default template, start with the [template workflow](../guide/README.md). CLI projects include `@charaorigin/openvn-engine`, with browser adapters under `/browser`. Examples share an `engine` session. Create or start it as indicated on each page.

Subscribe to startup and story state separately. As `bootState` moves from idle to ready, the game enters title. After `start()`, it stays in playing until end or the end of the top-level file. Cross-file jumps set busy first. See error in the game snapshot for failures. Browser players also need stage, media and storage integration.

## Creation and startup

- [`createEngine`](createEngine.md) — Create a story session or host a custom runtime
- [`boot`](boot.md) — Read configuration, player data and the entry scene
- [`bootState.getSnapshot`](bootState.getSnapshot.md) — Read startup progress
- [`bootState.subscribe`](bootState.subscribe.md) — Track initialization and pack loading
- [`bootState.cancel`](bootState.cancel.md) — Cancel the current startup task
- [`bootState.retry`](bootState.retry.md) — Restart a canceled or retryable startup task
- [`start`](start.md) — Start the story from the title screen
- [`dispose`](dispose.md) — End the session and release resources

## Story and interaction

- [`setLanguage`](setLanguage.md) — Switch languages at the current story position
- [`getSnapshot`](getSnapshot.md) — Get a read-only snapshot of the game
- [`subscribe`](subscribe.md) — Subscribe to game snapshot changes
- [`advance`](advance.md) — Advance one line or finish the current effect
- [`choose`](choose.md) — Submit a choice
- [`submitInput`](submitInput.md) — Validate and submit player input
- [`retryScene`](retryScene.md) — Retry the last failed scene read
- [`idle`](idle.md) — Wait for scene changes and background writes
- [`setAuto`](setAuto.md) — Toggle autoplay
- [`setFast`](setFast.md) — Toggle fast-forward
- [`previewScene`](previewScene.md) — Preview a scene from a given line

## Saves and player data

- [`save`](save.md) — Save progress to a regular slot
- [`load`](load.md) — Load a regular save
- [`listSaves`](listSaves.md) — List regular save summaries
- [`quickSave`](quickSave.md) — Overwrite the separate quick save
- [`quickLoad`](quickLoad.md) — Restore the latest quick save
- [`clearQuickSave`](clearQuickSave.md) — Delete the quick save for this game
- [`clearSaves`](clearSaves.md) — Delete all regular saves for this game
- [`saveNode`](saveNode.md) — Unlock a flowchart node and save progress
- [`loadNode`](loadNode.md) — Restore progress from a flowchart node
- [`unlockedNodes`](unlockedNodes.md) — List unlocked nodes
- [`getBacklog`](getBacklog.md) — Get recent dialogue checkpoints
- [`rewind`](rewind.md) — Rewind to a line of dialogue
- [`getPlayerData`](getPlayerData.md) — Read shared player data
- [`updateOptions`](updateOptions.md) — Merge and persist player options
- [`memoryStorage`](memoryStorage.md) — Create isolated in-memory storage
- [`indexedStorage`](indexedStorage.md) — Store saves and options in IndexedDB

## Assets and browsers

- [`indexedPackCache`](indexedPackCache.md) — Create an asset pack cache
- [`createBrowserResources`](createBrowserResources.md) — Load and verify asset packs in the browser
- [`parseManifest`](parseManifest.md) — Validate manifest structure and limits
- [`createPackSource`](createPackSource.md) — Create a resource provider with custom download and cache drivers
- [`catalog.has`](catalog.has.md) — Check whether an asset exists
- [`catalog.readText`](catalog.readText.md) — Read a text asset from the catalog
- [`catalog.readJson`](catalog.readJson.md) — Parse a JSON file in the catalog
- [`catalog.acquireUrl`](catalog.acquireUrl.md) — Get a temporary URL for an image or media file

## Commands, drivers and errors

- [`definitions`](definitions.md) — Read the original command definitions
- [`dialogDuration`](dialogDuration.md) — Calculate text reveal time in milliseconds
- [`BootError`](BootError.md) — Represent a startup error
- [`SaveError`](SaveError.md) — Identify the cause of a save error
- [`commands`](commands.md) — Look up engine commands and default progression
- [`drivers`](drivers.md) — Connect stage and media drivers

## Storage driver

- [`storage.getItem`](storage.getItem.md) — Read a storage key
- [`storage.setItem`](storage.setItem.md) — Write a value
- [`storage.keys`](storage.keys.md) — List string keys in storage
- [`storage.removeItem`](storage.removeItem.md) — Remove a key

## Startup tasks and resource lifecycle

- [`task.onCancel`](task.onCancel.md) — Register cleanup during startup
- [`task.assertCurrent`](task.assertCurrent.md) — Check whether a startup task is still current
- [`task.report`](task.report.md) — Report progress for the current startup phase
- [`source.mount`](source.mount.md) — Mount an asset catalog for a startup task
- [`catalog.activate`](catalog.activate.md) — Activate the prepared pack version
- [`catalog.dispose`](catalog.dispose.md) — Release a manually mounted catalog
- [`lease.release`](lease.release.md) — Release an asset URL
- [`cache.read`](cache.read.md) — Read a pack by cache key
- [`cache.write`](cache.write.md) — Store a verified pack
- [`cache.activate`](cache.activate.md) — Record the current asset release

## Custom runtime

- [`session.replaceStage`](session.replaceStage.md) — Replace the working stage
- [`session.commitStage`](session.commitStage.md) — Commit the computed stage
- [`session.setPhase`](session.setPhase.md) — Change the managed game phase
- [`session.after`](session.after.md) — Run a callback once after a delay
- [`session.every`](session.every.md) — Run a recurring managed callback
- [`session.onDispose`](session.onDispose.md) — Register a session cleanup callback
- [`session.enqueueWrite`](session.enqueueWrite.md) — Serialize asynchronous writes
- [`session.createEvent`](session.createEvent.md) — Create a session event channel
