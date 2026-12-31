---
title: "openvn inspect"
description: "Analyze scripts and asset references."
---

# openvn inspect

[Docs home](../README.md) · [Back to chapter](README.md)

Check scripts and assets from the project root. The default input is `public/game/`. You can override it for a single run.

```sh
openvn inspect
openvn inspect --game-dir public/game --json
```

Review the scene count and `analysis.diagnostics`. Use the file names and line numbers to fix issues, then run `openvn dev` to verify branches and stage effects. If analysis is missing, check for environment or configuration errors first.

Use `--config` to select another configuration, `--output-dir` to set the report location and `--dry-run` to check only prerequisites and the plan.
