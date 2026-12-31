<p align="center">
  <a href="https://openvisualnovel.com/en/"><img src="assets/OVN-black.png" width="360" alt="OpenVN Logo"></a>
</p>

<h1 align="center">Open Visual Novel (OpenVN)</h1>

<p align="center">
  <a href="README.md">中文</a> · <strong>English</strong> · <a href="README_JP.md">日本語</a> · <a href="README_KO.md">한국어</a> · <a href="README_FR.md">Français</a>
</p>

<p align="center">
  An <strong>open-source, complete and extensible</strong> visual novel engine for the web
</p>

<p align="center">
  <img src="assets/OVN-banner-en.png" width="100%" alt="OpenVN English promotional banner">
</p>

OpenVN is an open-source visual novel engine for the web. Write dialogue, choices and stage directions in plain text, preview your story in a browser and publish it as a static site. The project is in early development.

[Website](https://openvisualnovel.com/en/) · [Documentation](https://openvisualnovel.com/en/docs/) · [Interactive demo](https://openvisualnovel.com/en/examples/) · [Quick start](https://openvisualnovel.com/en/docs/guide/quick-start.html) · [Scripting](https://openvisualnovel.com/en/docs/script/README.html) · [Development](https://openvisualnovel.com/en/docs/guide/development.html) · [Publishing](https://openvisualnovel.com/en/docs/guide/release.html)

## Screenshots from *Letters from the Lighthouse* (灯塔来信)

The last ferry has just left when Lin Xi hands you a letter you wrote to yourself ten years ago. Will you flash a light across the bay or fold the letter back into a paper boat? Select a screenshot to enlarge it.

<table>
  <tr>
    <td width="50%" align="center"><a href="assets/examples/title.webp"><img src="assets/examples/title.webp" alt="A red postbox, the lighthouse at sunset and the main menu"></a><br>Title screen</td>
    <td width="50%" align="center"><a href="assets/examples/pier.webp"><img src="assets/examples/pier.webp" alt="Lin Xi holds up a letter on the pier"></a><br>Dialogue on the pier</td>
  </tr>
  <tr>
    <td width="50%" align="center"><a href="assets/examples/choice.webp"><img src="assets/examples/choice.webp" alt="Flash a light at the lighthouse or fold the letter into a boat"></a><br>A branching choice</td>
    <td width="50%" align="center"><a href="assets/examples/post.webp"><img src="assets/examples/post.webp" alt="Choose two of three clues to investigate with Ahe and Qiao Shan"></a><br>The old post office</td>
  </tr>
</table>

## Highlights

- **Write branching stories.** Use choices to split a scene into routes and variables to make later dialogue reflect earlier decisions.
- **Direct each scene.** Combine backgrounds, character sprites, transitions and sound. Use the built-in save slots, backlog and flowchart, or customize the interface and stage with React and Pixi.
- **Integrate and publish.** Use the parser and engine independently. Builder exports editable projects, static sites, single-HTML players, Electron desktop apps and Android apps.

## Use a visual editor

To create and edit OpenVN projects visually, [download CharaStudio](https://charastudio.net/).

## Quick start

We recommend Node.js 24 LTS. Install the OpenVN CLI globally once with npm.

```sh
npm install -g @charaorigin/openvn
```

Create a project in `my-story`, install its dependencies, and start the preview.

```sh
openvn init my-story
cd my-story
openvn install
openvn dev
```

If the current directory is empty, you can replace the first two lines with `openvn init .`.

Open the URL printed in the terminal and select **开始游戏** (Start) to play the bundled Chinese demo. Each project has its own save key in `public/game/config.txt`.

## Write a branching scene

This shorter version of the pier scene uses the background and character sprite included in the starter project. Back up `public/game/scene/start.txt`, replace its contents with the script below and save it as UTF-8. Start a new game after the page reloads.

```openvn
changeBg:pier.webp -next;
changeFigure:lin.webp -id=lin -next;
Lin Xi:The lighthouse is lit. How will you reply?;
setVar:flashes=0;
choose:Flash the torch three times:flash|Fold the letter into a boat:fold -label=How will you reply?;
label:flash;
setVar:flashes=3;
jumpLabel:reply;
label:fold;
:The tide carries the paper boat toward the lighthouse.;
label:reply;
:Across the bay, a light flashes back {flashes} times. -when=flashes>0;
Lin Xi:Come on. We still have to lock up the post office.;
end;
```

Pick the torch to see the lighthouse flash back **3** times. Pick the boat to watch it drift away. Both routes end with Lin Xi reminding you to lock up the post office.

### Reading the script

Write one instruction per logical line using `command:content -key=value -flag;`. Commands are case-sensitive. The first unescaped `;` ends the instruction. Anything after it is a comment. Use `\;` for a literal semicolon.

| Task | How it works |
| --- | --- |
| [Dialogue and narration](https://openvisualnovel.com/en/docs/script/say.html) | `Lin Xi:Let's go.;` shows a name. `:Dusk falls.;` clears it. Omit the colon to keep the previous speaker. |
| [Backgrounds](https://openvisualnovel.com/en/docs/script/changeBg.html) and [sprites](https://openvisualnovel.com/en/docs/script/changeFigure.html) | `changeBg` reads from `background/` and `changeFigure` from `figure/`. `-id=lin` names the sprite layer. `-next` groups the stage change with the next line. |
| [Choices](https://openvisualnovel.com/en/docs/script/choose.html) and [jumps](https://openvisualnovel.com/en/docs/script/jumpLabel.html) | Separate `text:target` pairs in `choose` with a vertical bar. `-label` sets the prompt. `label` marks a destination. `jumpLabel:reply;` skips the boat branch. |
| [Variables](https://openvisualnovel.com/en/docs/script/setVar.html) and [conditions](https://openvisualnovel.com/en/docs/script/syntax.html) | `setVar` stores the count. `{flashes}` inserts it into the text. `-when=flashes>0` shows that line only on the torch route. |
| [Scenes](https://openvisualnovel.com/en/docs/script/scenes.html) | `changeScene:post.txt;` opens the post office scene. To come back, use `callScene` and `return;`. `end;` ends the story. |

Try [the first lesson](https://openvisualnovel.com/en/docs/script/first-story.html) to ask for a name and check whether the player can afford a ticket. See also [music](https://openvisualnovel.com/en/docs/script/bgm.html), [sound effects](https://openvisualnovel.com/en/docs/script/playEffect.html) and [transitions](https://openvisualnovel.com/en/docs/script/setTransition.html).

## Check and build

Stop the dev server with Ctrl+C and run these commands in the project directory.

```sh
openvn doctor
openvn inspect
openvn build
openvn preview
```

Test both routes and deploy the entire `dist/` directory to a static host over HTTPS. For other platforms, see [CLI exports](https://openvisualnovel.com/en/docs/builder/README.html).

## Contributing

[Contribution guide](CONTRIBUTING.md) · [Parser](https://openvisualnovel.com/en/docs/parser/README.html) · [Engine API](https://openvisualnovel.com/en/docs/engine/README.html) · [Player template](https://openvisualnovel.com/en/docs/openvn/README.html) · [React components](https://openvisualnovel.com/en/docs/react/README.html) · [DOM components](https://openvisualnovel.com/en/docs/ui/README.html)

## Acknowledgments

Special thanks to the authors and contributors of [WebGAL](https://github.com/OpenWebGAL/WebGAL). The way their project combines dialogue, stage directions and branching choices in plain text inspired OpenVN’s scripting language and scene design.

## Sponsors

Thank you to our sponsors for supporting OpenVN.

- [**CharaGateway**](https://charagateway.com/) gives developers API access to large language models and tools for generating images, video, audio and 3D assets.
- [**CharaStudio**](https://charastudio.net/) is an AI storytelling platform for designing characters, outlining stories, writing fiction and creating comic storyboards.

## License

The engine is licensed under [MPL-2.0](LICENSE). When distributing builds, tell recipients how to obtain the corresponding MPL-covered source, including changes. Preserve copyright notices and check the licenses of fonts, assets and third-party components separately.
