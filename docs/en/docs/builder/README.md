---
title: "Builder · Validation and distribution"
description: "Check assets and export editable projects, websites, single HTML players, desktop apps and Android apps."
---

# Builder · Validation and distribution

[Docs home](../README.md)

Follow the [quick start](../guide/quick-start.md) to install the CLI and initialize a project. From the project directory, check the environment, scripts and assets before exporting the editable project and website.

```sh
openvn doctor
openvn inspect
openvn export --target project,web
```

The CLI reads `openvn.build.json`. Exports use the standard player and everything in `public/game/`, including custom screens. To publish a website with your own player changes, run `openvn build`.

## Configuration and output

Paths are relative to the configuration file. Set `product.id`, name and version before building a release. If you move the game data, point `gameDir` at the new `game/` directory.

```json
{
  "schemaVersion": 1,
  "gameDir": "public/game",
  "outputDir": "artifacts",
  "product": { "id": "org.example.station", "name": "The Last Train", "version": "1.0.0" },
  "targets": ["project", "web"],
  "web": { "base": "./", "archive": true }
}
```

| --target | Purpose | Release notes |
| --- | --- | --- |
| project | Editable project | Verify assets, configuration and scripts |
| web | Static website | Publish all of web/, including content/ |
| single-html | Single-file player | Deploy the manifest and asset packs separately |
| electron | Desktop | Defaults to Windows x64 NSIS. Use --no-cn-mirrors to switch mirrors |
| android | Android app | Use --variant debug for testing. Release builds require signing checks |

Use `--config` to select a configuration, `--game-dir` to override the input and `--output-dir` to set the output. Each build validates scripts and assets first and writes to a separate numbered directory. Run `openvn inspect --json` for machine-readable results.

## Single HTML player

Merge these fields into the configuration, replace the example domain and run `openvn export --target single-html`.

```json
{
  "singleHtml": {
    "ui": "react",
    "stage": "pixi",
    "manifestUrl": "https://cdn.example.org/station/content/manifest.json"
  }
}
```

Upload `single-html/content/releases/` first, preserving the directory structure, then upload manifest.json. Enable cross-origin access for the manifest and packs before distributing `single-html/player/index.html`. The first launch requires a network connection.

## CLI commands

- [`openvn doctor`](doctor.md) — Check the build environment
- [`openvn inspect`](inspect.md) — Analyze scripts and assets
- [`openvn export`](build.md) — Export one or more targets
