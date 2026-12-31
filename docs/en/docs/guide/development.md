---
title: "UI and player development"
description: "Configure built-in screens, adjust styles and add custom screens in a standalone project."
---

# UI and player development

[Docs home](../README.md) · [Back to the guide](README.md)

Follow the [quick start](quick-start.md). The project includes a React and Pixi player, title, text box, choices, menus and save screens. You can write scripts without touching UI code. For visual changes, start with the simplest option below.

## Choose a built-in variant

Change only the slots you want to replace in the `screens` field of `public/game/template/template.json`. Here is an example

```json
{
  "screens": {
    "choose": "sleek-dark",
    "textbox": "bare"
  }
}
```

See the [React screen reference](../react/README.md) for variants. For shared styles, edit `public/game/userStyleSheet.css`.

## Add a custom screen

For designs beyond the built-in variants and CSS, create a screen under `public/game/template/screens/<slot>/<variant>/`. Include `openvn-screen.json` and an entry file. Match directory names to the slot and `variantId`. Specify the entry file and `api: "react"` in the manifest.

See [Replace a screen or build a component](../openvn/screens.md) for a complete React example. Saving refreshes template assets and reloads the development server page. Test layout and interactions locally before running `openvn build`.

## Edit player code

To change startup, the stage or asset handling, start in `src/main.react.tsx`. Run `openvn dev` to load local code and `openvn typecheck` to check types separately.

Commit the run scripts, built-in dependencies, configuration and lockfile with your project. Keep edits out of generated folders such as `dist/` and `.openvn/cache/`.
