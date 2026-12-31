---
title: "Scripting"
description: "Learn branching stories in three lessons and look up commands, arguments and examples by task."
---

# Scripting

[Docs home](../README.md)

Start with the [quick start](../guide/quick-start.md) to open the sample, then work through these three lessons.

1. [Write a story with two routes](first-story.md) — Create a script, enter a name and test branches.
2. [Read a line of script](syntax.md) — Learn semicolons, continuations, shared arguments and effect order.
3. [Split scenes and manage assets](scenes.md) — Pass arguments, return values and load images dynamically.

This index groups all registered engine commands by purpose, including the internal comment marker. Each page covers syntax, arguments and examples. The default template uses React and Pixi. Individual pages explain DOM stage differences. Extensions can update stage state or pass data to the host. Their effects depend on the driver.

## Dialogue and timing

- [`say`](say.md) — Dialogue, narration and continuation
- [`intro`](intro.md) — Center chapter text
- [`wait`](wait.md) — Wait for a specified time
- [`setTextbox`](setTextbox.md) — Hide or restore the text box
- [`__commment`](__commment.md) — Comments and blank lines

## Choices, variables and control flow

- [`setVar`](setVar.md) — Set variables and scope
- [`showVars`](showVars.md) — Inspect current variables
- [`getUserInput`](getUserInput.md) — Prompt the player and validate input
- [`choose`](choose.md) — Show or disable choices
- [`label`](label.md) — Mark a position in a scene
- [`jumpLabel`](jumpLabel.md) — Jump to a label in this scene
- [`changeScene`](changeScene.md) — Switch to another file
- [`callScene`](callScene.md) — Call a subscene with a return value
- [`return`](return.md) — Return from a subscene
- [`end`](end.md) — End the current story

## Visuals and weather

- [`changeBg`](changeBg.md) — Change the background
- [`changeFigure`](changeFigure.md) — Place and remove sprites
- [`changeFigureDiff`](changeFigureDiff.md) — Change a character sprite variant
- [`pixiPerform`](pixiPerform.md) — Start weather particles
- [`pixiInit`](pixiInit.md) — Clear all weather layers
- [`setTransform`](setTransform.md) — Change DOM layer position and opacity

## Audio, video and gallery

- [`bgm`](bgm.md) — Play or stop looping music
- [`playEffect`](playEffect.md) — Play a sound effect
- [`playVideo`](playVideo.md) — Play a video clip
- [`unlockBgm`](unlockBgm.md) — Unlock a music track
- [`unlockCg`](unlockCg.md) — Unlock a gallery image

## Extensions requiring host support

- [`miniAvatar`](miniAvatar.md) — Store a dialogue portrait
- [`filmMode`](filmMode.md) — Store cinematic mode
- [`character`](character.md) — Store character information
- [`setFilter`](setFilter.md) — Store a filter
- [`setTransition`](setTransition.md) — Store transition settings
- [`setAnimation`](setAnimation.md) — Store an animation
- [`setComplexAnimation`](setComplexAnimation.md) — Store a composite animation
- [`setTempAnimation`](setTempAnimation.md) — Store a temporary animation
- [`applyStyle`](applyStyle.md) — Store style settings
- [`callSteam`](callSteam.md) — Request a Steam achievement
