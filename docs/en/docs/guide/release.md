---
title: "Build and publish"
description: "Build a website or multiplatform release from the OpenVN template and deploy it for players."
---

# Build and publish

[Docs home](../README.md) · [Back to the guide](README.md)

[Create a project with the CLI](quick-start.md) and run the following commands from its root.

## Build a static website

After testing your story and UI locally, build and preview the production version.

```sh
openvn build
openvn preview
```

The `openvn build` command checks TypeScript, compiles local player code and generates `dist/`. The preview command prints a local URL. Verify the entry scene, images, sound, choices and saves, then deploy the full contents of `dist/` to a static HTTPS site.

Preserve the directory structure. On updates, upload the new `content/` packs before replacing `content/manifest.json` to avoid mixing releases. Test with the preview server or an HTTP site. Opening the HTML file directly can give misleading results.

## Export editable projects and platform packages

Use [Builder](../builder/README.md) for archives, single HTML players, desktop and Android. In the generated `openvn.build.json`, `gameDir` points to `public/game/`. The `openvn export` command bundles the standard player and your custom screens. Changes to `src/` require `openvn build` for a custom web player.

Run the checks first, then build the `project` and `web` targets

```sh
openvn doctor
openvn inspect
openvn export --target project,web
```

Find output under `artifacts/<game ID>/<version>/<run ID>/`. The editable project lives in `project/` and the static site in `web/`. Other targets include `single-html`, `electron` and `android`. Configure signing before releasing on Android. See the [Builder guide](../builder/README.md) for project layouts and all arguments.

## Troubleshooting releases

| Symptom | What to check |
| --- | --- |
| Manifest fails to load | Check the deployment path, HTTPS, cross-origin settings and response type |
| Verification or decompression fails | Confirm the manifest and packs belong to the same build and the server serves the original bytes |
| Existing saves are missing | Check protocol, domain, port, storage permissions and `Game_key` |
| No sound after loading | Click the page to enable audio, then check file names, formats and volume |
| Command names appear in dialogue | Check ASCII punctuation and spelling against the [script index](../script/README.md) |

Before publishing, verify that `Game_key` is unique to your game. Review the [MPL-2.0 license](https://www.mozilla.org/MPL/2.0/) and distribution rights for all assets.
