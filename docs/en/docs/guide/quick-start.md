---
title: "Install the OpenVN CLI and create a project"
description: "Install @charaorigin/openvn globally, initialize a project and start writing scripts and building screens."
---

# Install the OpenVN CLI and create a project

[Docs home](../README.md) · [Back to the guide](README.md)

## Install the CLI

Install [Node.js 24 LTS](https://nodejs.org/) with npm and open a terminal. One global installation of `@charaorigin/openvn` provides both `openvn` and `openvn-cli`. The two version commands should print the same number.

```sh
npm install -g @charaorigin/openvn
openvn --version
openvn-cli --version
```

Run the install command again to upgrade. Existing projects keep their scripts, screens and player code.

If the shell cannot find `openvn`, reopen the terminal and check that npm’s global executable directory is on PATH. Run `openvn --help` to list commands.

## Initialize a project

In the parent directory, create a project called `my-story`. You can replace `openvn` with `openvn-cli` in every command. For example, run either `openvn-cli init my-story` or `openvn init my-story` once.

```sh
openvn init my-story
cd my-story
openvn install
openvn dev
```

The `openvn init` command copies the scripts, assets, screen settings and player code from Letters from the Lighthouse. Each project gets its own save key and product ID. Run `openvn init .` in an empty directory. The CLI leaves nonempty directories untouched.

Run `openvn install` with an internet connection to install project dependencies. For subsequent sessions, run `openvn dev` in the project directory.

## Change the first line of dialogue

Open the URL printed in the terminal, usually [http://127.0.0.1:3000](http://127.0.0.1:3000/). Select Start Game and find Lin Xi’s first line. Open `public/game/scene/start.txt` in a text editor. Keep the first two lines for the background and character and replace the first line of dialogue with the following.

```openvn
Lin Xi:Just in time! The last ferry hasn’t left yet.;
```

Save as UTF-8. After the page reloads, start the game again to check the new line. Press Ctrl+C to stop the preview. To use a different port, run `openvn dev --port 3100`.

## Find your files

All paths below start in your new `my-story/` directory. Keep your work in this project.

| Path | Purpose |
| --- | --- |
| `public/game/config.txt` | Game title, save key and feature flags |
| `public/game/scene/` | Entry file `start.txt` and other scenes |
| `public/game/background/`, `public/game/figure/` and similar folders | Backgrounds, characters and other assets |
| `public/game/template/template.json` | Built-in screen selection |
| `public/game/template/screens/` | Custom screens |
| `src/main.react.tsx` | Player entry point |
| `openvn.build.json` | Product ID, version and export settings |

New projects can use the generated `Game_key` and `product.id`. Back up older projects before migrating and preserve identifiers and asset paths. See [Project settings](../openvn/config.md).

## Check and build

```sh
openvn typecheck
openvn build
openvn preview
```

Run `openvn typecheck` to check TypeScript. The `openvn build` command checks types and builds a deployable site in `dist/`. Use `openvn preview` to serve the latest build on port 4173 by default. Rebuild after edits to update the production preview.

Next, [write a branching story](../script/first-story.md), [customize the UI](development.md) or [build and publish](release.md).
