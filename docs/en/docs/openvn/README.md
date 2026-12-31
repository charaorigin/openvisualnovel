---
title: "OpenVN · Default player template"
description: "Write your game, choose screens and prepare a release in a CLI project."
---

# OpenVN · Default player template

[Docs home](../README.md) · [Template workflow](../guide/README.md)

Projects created with the [OpenVN CLI](../guide/quick-start.md) include a React and Pixi player, story engine, asset loading, browser saves and default screens. Store scripts and assets in `public/game/`.

## Find a task

| Task | File or guide |
| --- | --- |
| Write scenes and add images and sounds | `public/game/scene/` and asset folders. See [Scripting](../script/README.md) |
| Change the title, save key and menus | [`public/game/config.txt`](config.md) |
| Choose title, text box and choice variants | `public/game/template/template.json`. See [Player development](../guide/development.md) |
| Change global styles | `public/game/userStyleSheet.css` |
| Add custom UI components | `public/game/template/screens/`. See [Custom screens](screens.md) |
| Run and build locally | [Quick start](../guide/quick-start.md) · [Build and publish](../guide/release.md) |

Save scripts, settings, assets and custom screens and run `openvn dev` to preview. Asset preparation and builds regenerate `dist/` and `public/content/`, so keep edits in source files.

## Build the game

Run `openvn build` in the project directory, then check the site with `openvn preview`. For archives or other platforms, use [openvn export](../builder/README.md).
