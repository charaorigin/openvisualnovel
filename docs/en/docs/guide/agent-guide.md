---
title: "Guide for coding agents"
description: "Help a coding agent write a visual novel, develop screens and reuse OpenVN components."
---

# Guide for coding agents

[Docs home](../README.md) · [Back to the guide](README.md)

This guide assumes your agent can read and edit files. Use the [quick start](quick-start.md) to create a project and open its directory in the agent. The default template includes the engine, asset loading, saves, a React and Pixi stage and common screens.

## Before you start

Ask the agent to inspect your project and the relevant documentation. Define the scope by covering these points

- Story, audience, tone, length and number of endings.
- Whether the agent can change screens or add components alongside scripts and assets.
- Existing files, available assets and content to preserve.
- Acceptance criteria, such as reaching every ending or using the UI at 1280 × 720.

Have the agent verify available assets, commands and APIs in the [script reference](../script/README.md), [template settings](../openvn/README.md), [React components](../react/README.md) or [DOM components](../ui/README.md).

## Write a visual novel with an agent

### Plan the story first

Request a short outline with the cast, scene order, branch conditions and ending of each route. Review it before scripting to avoid duplicate scenes and missing routes.

### Write to the project directory

Keep game files in `public/game/`. The default entry is `scene/start.txt`. Put other scenes alongside it and backgrounds, sprites, music and effects in their respective folders. Match asset names exactly. Set the title and save key in `config.txt` and keep the unique `Game_key` from the CLI.

Follow the [scripting guide](../script/README.md) and command reference. Use documented commands, arguments and formats. Verify that each branch reaches an ending and every scene target exists. Check availability and distribution rights before adding assets.

### Verify the story

Check the entry point, all scene references, choices and endings. Run `openvn dev` and play every route in a browser. File and parser checks alone cannot verify the player experience.

## Develop screens with an agent

Check what the template already offers before choosing how much to change

1. For built-in title, text box or choice variants, edit `screens` in `public/game/template/template.json`.
2. For colors, spacing or fonts, edit `public/game/userStyleSheet.css`.
3. For a new screen, follow the [custom screen guide](../openvn/screens.md) and add `openvn-screen.json` and a component entry under `public/game/template/screens/<slot>/<variant>/`.
4. Edit `src/` only for changes to startup, stage or asset integration.

React screens follow the template’s `model` and `actions` interfaces. Have the agent read the screen reference and implementation, then reuse `GameProvider`, `GameScreens`, the registry and Pixi stage. Keep engine state and saves under engine control. For native DOM projects, reuse [UI components and slots](../ui/README.md).

Test normal and disabled states, long text, narrow screens or target resolutions, keyboard and mouse input and loading failures. Check the console for missing assets and unhandled exceptions.

## Integrate OpenVN components into an app

To add React pages to a project, see the [React example](../react/README.md). For native UI, see [DOM slots](../ui/mountSlot.md).

Use public props and actions and derive UI data from snapshots. Access the engine through public methods such as `engine.choose()` and `engine.advance()`. If the template meets your needs, edit game settings and custom screens directly and keep the existing app entry.

## Verification and delivery

Run the relevant commands from the project root

```sh
openvn dev
openvn build
openvn preview
```

Use `openvn dev` for interactive previews, `openvn build` to generate `dist/` and `openvn preview` to check the production build. For project archives or other platforms, use [openvn export](../builder/README.md). Keep edits and source commits out of generated directories such as `dist/`, `.openvn/cache/` and `public/content/`.

Ask for a report of changed source files, routes and UI states tested, commands run and remaining limitations. Identify any checks that were skipped.

## Reusable task description

```text
Keep all changes inside the project created by the CLI.

Goal
[Story, UI or component integration goal]

Allowed changes
[Specific files or directories]

Preserve
[Story, UI, settings or behavior to keep]

Acceptance criteria
[Routes, resolutions, interactions, build outputs or other verifiable conditions]

Read relevant scripting, template or component docs and inspect existing code. Reuse documented commands and components. Verify each API. Run the appropriate preview or build and report changes and results.
```
