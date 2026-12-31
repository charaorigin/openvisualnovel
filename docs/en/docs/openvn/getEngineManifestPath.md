---
title: "Check versions and the asset manifest"
description: "Verify the CLI version, built player version and game ID."
---

# Check versions and the asset manifest

[Docs home](../README.md) · [Back to chapter](README.md)

Check the installed CLI version from your project directory, then build the project.

```sh
openvn --version
openvn build
```

- The player version used for the build appears in `dist/openvn-engine.json`. Older projects can use a different player version from the newly installed CLI.
- The file `dist/content/manifest.json` records the game ID, release and packs. Its `gameId` should match `product.id` in `openvn.build.json`.

For missing images or audio after an update, run `openvn preview` locally. Verify that the deployed manifest and packs come from the same build. Keep generated files intact and rebuild after editing the project.
