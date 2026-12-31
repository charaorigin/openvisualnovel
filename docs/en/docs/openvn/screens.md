---
title: "Replace a screen or build a component"
description: "Change the default appearance and create ticket-style choices with React."
---

# Replace a screen or build a component

[Docs home](../README.md) · [Back to chapter](README.md)

## Select a built-in variant

Open `public/game/template/template.json` and edit the relevant screens fields. For example, change choose to sleek-dark and textbox to bare. Keep the other settings.

```json
{
  "screens": {
    "choose": "sleek-dark",
    "textbox": "bare"
  }
}
```

See [Default preset](../react/defaultPreset.md) and [Optional variants](../react/optionalVariants.md) for all options. For styling alone, edit `public/game/userStyleSheet.css`.

## Create ticket-style choices

Create these two files in `public/game/template/screens/choose/ticket/`. Match screen and variantId in the metadata to the directory names.

### openvn-screen.json

```json
{
  "screen": "choose",
  "variantId": "ticket",
  "name": "Ticket",
  "version": "1.0.0",
  "api": "react",
  "entry": "index.js",
  "parts": []
}
```

### index.js

```js
const { createElement: h } = globalThis.__OPENVN_UI_SDK__.react

export default function Ticket({ model, actions }) {
  return h('div', { className: 'ovn-choices', 'aria-label': model.label },
    model.options.map(item => h('button', {
      key: item.id,
      type: 'button',
      disabled: item.disabled,
      onClick: () => actions.choose(model.requestId, item.id)
    }, 'Ticket ' + item.id + ' · ' + item.text))
  )
}
```

Set `screens.choose` to `ticket` in template.json, save and reopen the game. Both replies on the pier should start with “Ticket”. Switch back to default before removing the variant.

With `api: "react"`, the component receives [ChoiceProps](../react/ChooseScreen.md). The optional style field points to local CSS or SCSS. Use browser-ready ESM with dependencies provided by the host SDK or bundled ahead of time. The loader executes component code, so install only trusted components.
