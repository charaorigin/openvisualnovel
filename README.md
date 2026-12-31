<p align="center">
  <a href="https://openvisualnovel.com/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/OVN-white.png">
      <img src="assets/OVN-black.png" width="152" alt="OpenVN">
    </picture>
  </a>
</p>

<h1 align="center">Open Visual Novel</h1>

<p align="center">
  OpenVN 是一款开源的网页视觉小说引擎。<br>
  用纯文本编写对白、分支和演出，在浏览器中预览，再将作品发布为静态网站。
</p>

<p align="center">
  <a href="https://openvisualnovel.com/docs/guide/quick-start.html"><img src="assets/readme/zh/start.svg" alt="快速开始" width="140" height="46"></a>
  <a href="https://openvisualnovel.com/examples/"><img src="assets/readme/zh/demo.svg" alt="在线试玩" width="140" height="46"></a>
  <a href="https://openvisualnovel.com/docs/"><img src="assets/readme/zh/docs.svg" alt="文档中心" width="140" height="46"></a>
  <a href="https://openvisualnovel.com/"><img src="assets/readme/zh/website.svg" alt="项目官网" width="140" height="46"></a>
</p>

<p align="center">
  <kbd>&nbsp;中文&nbsp;</kbd>&ensp;<a href="README_EN.md">English</a>&ensp;<a href="README_JP.md">日本語</a>&ensp;<a href="README_KO.md">한국어</a>&ensp;<a href="README_FR.md">Français</a>
</p>

## 《灯塔来信》实机截图

最后一班渡船刚刚离岸，林汐递来一封信。那是十年前的你写给自己的。你会朝灯塔闪三下手电，还是把信折回纸船？点击截图可查看大图。

<table>
  <tr>
    <td width="50%" align="center"><a href="assets/examples/title.webp"><img src="assets/examples/title.webp" alt="落日下的灯塔、红邮筒和开始游戏菜单"></a><br>标题画面</td>
    <td width="50%" align="center"><a href="assets/examples/pier.webp"><img src="assets/examples/pier.webp" alt="林汐站在码头，手里拿着一封信"></a><br>码头对白</td>
  </tr>
  <tr>
    <td width="50%" align="center"><a href="assets/examples/choice.webp"><img src="assets/examples/choice.webp" alt="玩家可以朝灯塔闪三下手电，或把信折回纸船"></a><br>剧情分支</td>
    <td width="50%" align="center"><a href="assets/examples/post.webp"><img src="assets/examples/post.webp" alt="阿禾和乔杉身旁列出三条线索，玩家可调查其中两条"></a><br>旧邮局调查</td>
  </tr>
</table>

## 特性

- **编写剧情**　用对白、旁白和选项组织场景，用变量记录玩家的决定，让后续台词随选择变化。
- **定制演出**　组合背景、立绘、转场和声音。内置界面提供存读档、回看和流程图，也可以用 React 和 Pixi 定制界面与舞台。
- **集成与发布**　解析器和剧情引擎可独立使用。Builder 支持导出可编辑工程、静态网站、单 HTML 播放器、Electron 桌面应用和 Android 应用。

## 快速开始

推荐使用 [Node.js 24 LTS](https://nodejs.org/)。用 npm 全局安装 OpenVN CLI（只需一次）。

```sh
npm install -g @charaorigin/openvn
```

在当前目录下创建 `my-story` 项目，安装依赖并启动预览。

```sh
openvn init my-story
cd my-story
openvn install
openvn dev
```

如果当前目录为空，也可以用 `openvn init .` 代替前两行。

打开终端显示的地址，点击「开始游戏」即可体验《灯塔来信》。作品设置在 `public/game/config.txt`，每个新项目都有独立的存档键。

喜欢用可视化界面创作？可以用 [CharaStudio](https://charastudio.net/) 创建和编辑 OpenVN 项目。

## 视觉小说脚本入门

下面把码头的回信场景缩成两条路线，沿用示例自带的背景和立绘。在新项目里备份 `public/game/scene/start.txt`，再用以下内容替换原文。以 UTF-8 保存，页面自动刷新后重新开始游戏。

```openvn
changeBg:pier.webp -next;
changeFigure:lin.webp -id=lin -next;
林汐:灯塔亮了。你打算怎么回信？;
setVar:flashes=0;
choose:朝灯塔闪三下手电:flash|把信折回纸船的样子:fold -label=怎么回信？;
label:flash;
setVar:flashes=3;
jumpLabel:reply;
label:fold;
:纸船顺着潮水漂向灯塔。;
label:reply;
:对岸也闪了 {flashes} 下。 -when=flashes>0;
林汐:走吧，邮局还等着我们关门呢。;
end;
```

选手电，对岸的灯也会闪 **3** 下。选纸船，旁白会写到纸船随潮水漂走。两条路线在 `label:reply;` 汇合，接着显示林汐的最后一句台词。

<details>
<summary><strong>脚本语法与指令参考</strong></summary>

每个逻辑行写一条指令，格式为 `命令:内容 -参数=值 -开关;`。命令区分大小写，分隔符用半角字符。第一个未转义的 `;` 结束正文，后面可写注释。正文里的英文分号写作 `\;`。

| 用途 | 写法和效果 |
| --- | --- |
| [对白与旁白](https://openvisualnovel.com/docs/script/say.html) | `林汐:走吧。;` 显示姓名，`:天黑了。;` 清空姓名。省略冒号则沿用上一位说话人。 |
| [背景](https://openvisualnovel.com/docs/script/changeBg.html)与[立绘](https://openvisualnovel.com/docs/script/changeFigure.html) | `changeBg` 从 `background/` 取图，`changeFigure` 从 `figure/` 取图。`-id=lin` 标识角色图层，`-next` 让演出和下一句一起呈现。 |
| [选择](https://openvisualnovel.com/docs/script/choose.html)与[跳转](https://openvisualnovel.com/docs/script/jumpLabel.html) | `choose` 用竖线分隔多个 `选项文字:目标`，`-label` 设置问题。`label` 标出落点，`jumpLabel:reply;` 跳过纸船分支。 |
| [变量](https://openvisualnovel.com/docs/script/setVar.html)与[条件](https://openvisualnovel.com/docs/script/syntax.html) | `setVar` 记录闪灯次数，`{flashes}` 把数值写进台词。`-when=flashes>0` 让这一句只在闪灯后出现。 |
| [场景切换](https://openvisualnovel.com/docs/script/scenes.html) | `changeScene:post.txt;` 进入旧邮局。需要返回时用 `callScene` 调用子场景，在子场景用 `return;` 返回。`end;` 结束整个故事。 |

继续试试[第一课《末班车》](https://openvisualnovel.com/docs/script/first-story.html)，给主角起名，用硬币数量决定能否买票。更多演出指令见[背景音乐](https://openvisualnovel.com/docs/script/bgm.html)、[音效](https://openvisualnovel.com/docs/script/playEffect.html)和[转场](https://openvisualnovel.com/docs/script/setTransition.html)。

</details>

## 检查与构建

按 <kbd>Ctrl</kbd> + <kbd>C</kbd> 停止开发预览，在作品目录运行以下命令。

```sh
openvn doctor
openvn inspect
openvn build
openvn preview
```

确认两条路线都能正常播放后，将整个 `dist/` 目录部署到 HTTPS 静态站点。其他平台请参阅 [CLI 导出指南](https://openvisualnovel.com/docs/builder/README.html)。

## 开发与贡献

OpenVN 目前处于早期开发阶段。欢迎提交问题、改进文档或贡献代码。

| 开发任务 | 相关文档 |
| --- | --- |
| **创作与发布** | [脚本手册](https://openvisualnovel.com/docs/script/README.html) · [构建与发布](https://openvisualnovel.com/docs/guide/release.html) |
| **集成剧情引擎** | [解析器](https://openvisualnovel.com/docs/parser/README.html) · [引擎 API](https://openvisualnovel.com/docs/engine/README.html) |
| **定制玩家界面** | [界面开发](https://openvisualnovel.com/docs/guide/development.html) · [玩家模板](https://openvisualnovel.com/docs/openvn/README.html) · [React 组件](https://openvisualnovel.com/docs/react/README.html) · [DOM 组件](https://openvisualnovel.com/docs/ui/README.html) |
| **参与项目** | [贡献指南](CONTRIBUTING.md) · [更新日志](CHANGELOG_CN.md) |

## 项目致谢

特别感谢 [WebGAL](https://github.com/OpenWebGAL/WebGAL) 项目的原作者和贡献者。该项目用简洁的文本指令串联对白、舞台演出与剧情分支，为 OpenVN 的脚本语法和演出设计提供了重要启发。

## 赞助商

感谢以下赞助商对 OpenVN 开源项目的支持。

| 赞助商 | 服务 |
| --- | --- |
| [**CharaGateway**](https://charagateway.com/) | 为开发者提供大语言模型以及图像、视频、音频和 3D 生成服务的 API。 |
| [**CharaStudio**](https://charastudio.net/) | 面向创作者的 AI 故事创作平台，支持设计角色、构思故事大纲、撰写小说和制作漫画分镜。 |

## 许可

引擎代码以 [MPL-2.0](LICENSE) 发布。分发构建时需告知接收者如何取得对应版本的受许可源码及修改，例如随附源码或提供有效下载链接。请保留原版权声明，并单独核对字体、素材和第三方组件的许可。

<p align="center">
  <a href="#open-visual-novel">↑ 返回顶部</a>
</p>
