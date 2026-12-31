---
title: "OpenVN user and developer guide"
description: "Find tutorials, script commands and module APIs for your project."
---

# OpenVN user and developer guide

Write a story in plain text, preview it in a browser and publish it as a website or app. [Install the OpenVN CLI](guide/quick-start.md) to start working in your own project.

## Choose a starting point

| Goal | Suggested reading |
| --- | --- |
| Create and publish a game from the template | [Workflow](guide/README.md) → [Quick start](guide/quick-start.md) → [Scripting](script/first-story.md) → [Publishing](guide/release.md) |
| Work with a coding agent | [Guide for coding agents](guide/agent-guide.md) |
| Look up commands and arguments | [Script reference](script/README.md) · [Choices](script/choose.md) · [Variables](script/setVar.md) · [Sprites](script/changeFigure.md) |
| Develop a custom UI | [Player development](guide/development.md) → [Replace screens](openvn/screens.md) → [React components](react/README.md) |
| Build and deliver | [Publishing](guide/release.md) → [Builder](builder/README.md) |

## Module reference

| Module | Topics |
| --- | --- |
| [OpenVN CLI](guide/quick-start.md) | Project setup, development server, type checks and builds |
| [parser](parser/README.md) | Scripts, configuration, line continuations and asset references |
| [engine](engine/README.md) | Startup, progression, input, saves, drivers and asset packs |
| [react](react/README.md) | React components, hooks, screen registry and Pixi stage |
| [ui](ui/README.md) | Native DOM components, slots, save controller and stage |
| [openvn](openvn/README.md) | Default player, configuration and custom screens |
| [builder](builder/README.md) | Environment checks, script validation and multiplatform exports |

## Example conventions

[Create a project with the CLI](guide/quick-start.md) and run commands from its root. Script and asset paths are relative to `public/game/`. In API examples, `?` marks optional parameters. Short snippets reuse instances created earlier in the chapter. Times are in milliseconds unless specified.

[Developer guide](guide/README.md) · [Scripting guide](script/README.md)
