---
title: "Locate the website output"
description: "Build the player with openvn build and find the deployable site."
---

# Locate the website output

[Docs home](../README.md) · [Back to chapter](README.md)

Run these commands in the [initialized project](../guide/quick-start.md).

```sh
openvn build
openvn preview --port 4173
```

After a successful build, deploy the site in `dist/`. Open the [local preview](http://127.0.0.1:4173/) and check the title, background and first scene. Preserve the files and subdirectories inside `dist/`.

With `openvn export --target web`, the site appears under `web/` in the export directory. See [Validation and distribution](../builder/README.md) for settings.
