---
title: "openvn export"
description: "Export one or more targets from the project directory."
---

# openvn export

[Docs home](../README.md) · [Back to chapter](README.md)

Preview the export plan before running it. If you omit `--target`, the command uses `targets` from `openvn.build.json`.

```sh
openvn export --target project,web --dry-run
openvn export --target project,web
```

| Parameters | Effect |
| --- | --- |
| `--target` | Choose `project`, `web`, `single-html`, `electron` or `android`. Separate multiple targets with commas |
| `--config` | Select a configuration file |
| `--game-dir` | Override the game directory for this run |
| `--output-dir` | Set the output directory (default `artifacts/`) |
| `--static-js` | Generate static JS asset bundles for the web target |
| `--variant` | Android build mode, either `debug` or `release` |
| `--no-cn-mirrors` | Disable mainland China mirrors for Electron |
| `--dry-run` | Check the environment and plan only |
| `--json` | Print a machine-readable report |

Some targets may fail while others succeed. Check `status`, `targets` and `exitCode` in the report and find the output directory in `output`. Exports use the standard player. Use [openvn build](../guide/release.md) to publish a customized web player.
