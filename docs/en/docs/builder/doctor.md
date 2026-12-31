---
title: "openvn doctor"
description: "Check the build environment and platform prerequisites."
---

# openvn doctor

[Docs home](../README.md) · [Back to chapter](README.md)

Run the check in your project directory. If you omit the target, the command reads `targets` from `openvn.build.json`.

```sh
openvn doctor
openvn doctor --target web,android
openvn doctor --target electron --json
```

Checks cover Node.js, npm, dependencies, input and output directory permissions and platform tools. Android requires JDK 21 and Android SDK 35. Electron currently requires Windows x64.

Pass `--json` to read the `checks` array. Each entry identifies the affected `target`, result (`status`), observed value (`actual`) and suggested `fix`. Exit code 0 means success, 1 indicates a target environment issue and 2 indicates a shared prerequisite or configuration error.
