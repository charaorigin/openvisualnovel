---
title: "Create and publish with the CLI"
description: "Write scripts, configure a project, develop screens and publish from the OpenVN template."
---

# Create and publish with the CLI

[Docs home](../README.md)

Use the [OpenVN CLI](quick-start.md) to copy the read-only template into a new project. Write scripts, add assets and configure screens under `public/game/`. Preview with `openvn dev` and build the website with `openvn build`.

Installing `@charaorigin/openvn` provides both `openvn` and `openvn-cli`. They accept the same subcommands and arguments.

```sh
npm install -g @charaorigin/openvn
openvn init my-story
cd my-story
openvn install
openvn dev
```

| Stage | Read | Outcome |
| --- | --- | --- |
| Create a project | [Quick start](quick-start.md) | Run Letters from the Lighthouse locally and locate your files |
| Write the story | [Scripting](../script/first-story.md) · [Project settings](../openvn/config.md) | Write scenes and configure game identity and menus |
| Customize the UI | [Player development](development.md) | Choose a theme or add custom components |
| Build and publish | [Build and publish](release.md) | Build a website, an editable project or a platform package |

Follow the table in order for your first project. For an existing game, start at the relevant step.
