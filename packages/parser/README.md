# @charaorigin/openvn-parser 使用说明

**可以在其他前端项目中独立使用。** `@charaorigin/openvn-parser` 将剧情文本解析为 JavaScript 对象，也能读写作品配置。它没有运行时包依赖，可以在 Vue、React、原生 JavaScript 项目中用于对白提取、剧情编辑、分支分析和素材清点。

如果只想在网页上显示「谁说了什么」，引入这个包就够了。要让玩家点击选项后切换场景、播放演出或读档，还需要 OpenVN 引擎或自行实现相应的运行逻辑。

## 1. 和 OpenVN 的关系

| 阶段 | 负责模块 | 工作内容 |
| --- | --- | --- |
| 构建项目 | 根目录的 [npm 脚本](../../package.json) | `npm run dev` 和 `npm run build` 先用 Rollup 构建解析器，再启动或打包引擎 |
| 读取剧情 | 引擎的 [sceneFetcher](../openvn/src/Core/controller/scene/sceneFetcher.ts) | 获取场景文件，拿到文本 |
| 解析文本 | [SceneParser](src/index.ts) | 识别命令、参数和行号，按需收集资源与子场景引用 |
| 执行剧情 | 引擎的 [scriptExecutor](../openvn/src/Core/controller/gamePlay/scriptExecutor.ts) 和 [runScript](../openvn/src/Core/controller/gamePlay/runScript.ts) | 计算变量和条件、推进语句指针、分发命令并安排演出 |

源码工作区中，`@charaorigin/openvn-template` 和 `@charaorigin/openvn-engine` 均依赖 `@charaorigin/openvn-parser`。模板的 [Core/parser/sceneParser.ts](../openvn/src/Core/parser/sceneParser.ts) 是适配层，负责注入引擎的命令表、默认推进规则、资源路径映射和预取回调。独立项目可以使用解析器自带的默认配置，无需复制引擎代码。

**修改剧情和修改解析器的操作不同。** 修改 `.txt` 后重新加载文本即可。修改 `packages/parser/src/` 后需要重新构建解析器。已经启动的引擎开发服务不会持续编译这个工作区，重启根目录的 `npm run dev` 即可更新。

## 2. 在独立前端项目中安装

公开发布后可用 `npm install @charaorigin/openvn-parser`。CommonJS 使用 `require("@charaorigin/openvn-parser").default`。以下示例使用仓库源码生成本地安装包，无需依赖 npm 公共仓库的发布状态。

先在 OpenVN 仓库根目录运行以下命令。已按当前锁文件安装依赖时可跳过第一行。

```sh
npm ci
npm run parser:build
npm pack ./packages/parser
```

当前版本会在仓库根目录生成 `charaorigin-openvn-parser-1.0.0.tgz`。将它复制到独立前端项目的根目录，在该项目中执行以下命令。版本变化时以 `npm pack` 输出的文件名为准。

```sh
npm install ./charaorigin-openvn-parser-1.0.0.tgz
```

安装后，前端项目可以脱离 OpenVN 源码运行。若其他机器或 CI 也要通过相对路径安装，请将压缩包与项目一起分发。更新解析器后需重新构建、打包并在使用方更新依赖。

本地联调也可以在相邻的前端项目中运行 `npm install ../OpenVisualNovel/packages/parser`。这种方式要求原目录一直存在，并提前生成 `build/`。在 OpenVN 自己的工作区内，根目录的 `npm ci` 已负责链接本地包。

## 3. Vite 示例：提取对白和分支

把下面的代码放进前端项目的 `src/main.js`，或在其他模块中调用。示例直接解析内存中的字符串，不需要游戏服务器或真实素材。

```js
import SceneParser, { ADD_NEXT_ARG_LIST, SCRIPT_CONFIG } from '@charaorigin/openvn-parser';

const parser = new SceneParser(
  () => {},            // 收集资源与子场景，但不发起下载
  (fileName) => fileName, // 保留原文件名
  ADD_NEXT_ARG_LIST,
  SCRIPT_CONFIG,
);

const source = [
  'changeBg:school.webp -next;',
  '小明:今天天气真好！;',
  'choose:去学校:school.txt|回家:home.txt;',
].join('\n');

const scene = parser.parse(source, 'start.txt', 'game/scene/start.txt');
const say = SCRIPT_CONFIG.find(item => item.scriptString === 'say').scriptType;
const dialogue = scene.sentenceList
  .filter(line => !line.isLineBreakHolder && line.command === say)
  .map(line => ({
    line: line.startLine + 1,
    speaker: line.args.find(arg => arg.key === 'speaker')?.value ?? '',
    text: line.content,
  }));

console.log(dialogue);
console.log(scene.assetsList.map(asset => asset.url));
console.log(scene.subSceneList);
```

预期输出依次为：

```text
[{ line: 2, speaker: '小明', text: '今天天气真好！' }]
['school.webp']
['school.txt', 'home.txt']
```

在 Vue 或 React 中，可以把 `dialogue` 交给列表组件。若文本来自文件，由应用读取后传给 `parse`。第三个参数 `sceneUrl` 只记录场景来源，解析器不会根据它请求文件。

```js
async function loadScene(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`读取场景失败，HTTP ${response.status}`);
  return parser.parse(await response.text(), new URL(response.url).pathname.split('/').pop(), url);
}
```

## 4. 普通 HTML 页面直接使用

从构建结果复制 `build/umd/index.global.js` 到 HTML 页面所在目录。使用普通 `script` 标签加载，构造函数位于全局对象的 `default` 属性。

```html
<!doctype html>
<meta charset="utf-8">
<pre id="result"></pre>
<script src="./index.global.js"></script>
<script>
  const lib = window.openvnParser;
  const parser = new lib.default(undefined, name => name, lib.ADD_NEXT_ARG_LIST, lib.SCRIPT_CONFIG);
  const scene = parser.parse('小明:你好！;', 'demo.txt', 'demo.txt');
  document.getElementById('result').textContent = scene.sentenceList[0].content;
</script>
```

页面应显示「你好！」。Vite 使用 `build/es/index.js`，CommonJS 使用 `build/cjs/index.cjs`，TypeScript 类型入口为 `build/types/index.d.ts`。Node.js 使用 `require` 时会解析到 CommonJS 入口，可以用 `const { default: SceneParser, SCRIPT_CONFIG, ADD_NEXT_ARG_LIST } = require('@charaorigin/openvn-parser')` 在 `.cjs` 中使用。

## 5. 接口与返回值

### 构造参数

| 顺序 | 参数 | 使用方式 |
| --- | --- | --- |
| 1 | `assetsPrefetcher` | 传 `undefined` 只解析语句。传函数启用扫描，函数接收去重后的资源列表。只做统计可传 `() => {}` |
| 2 | `assetSetter` | 接收文件名和[资源类型](src/interface/assets.ts)，返回路径字符串。可保留原名，或按类型映射到业务项目的 URL |
| 3 | `ADD_NEXT_ARG_LIST` | 为指定命令自动补充 `next` 参数。解析器记录标记，实际推进由执行器处理 |
| 4 | `SCRIPT_CONFIG` | 命令名与数字类型的映射，支持配置数组或 Map，见[默认命令表](src/config/scriptConfig.ts) |

### 解析结果

`parse(rawScene, sceneName, sceneUrl)` 同步返回 [IScene](src/interface/sceneInterface.ts)。在 TypeScript 项目中，可用 `type Scene = ReturnType<SceneParser['parse']>` 推导类型。

| 字段 | 含义 |
| --- | --- |
| `sceneName`、`sceneUrl` | 调用方提供的场景名称与来源 |
| `sentenceList` | 按行排列的语句。每条包含数字类型 `command`、原始命令头 `commandRaw`、正文 `content`、参数数组 `args` 和行内注释 `inlineComment` |
| `assetsList` | 按资源类型和 URL 去重的资源。逐句引用见 `sentenceAssets` |
| `subSceneList` | 当前场景直接引用的子场景，可能重复。逐句引用见 `subScene`。需要完整分支图时由应用递归读取并记录已访问的 URL |

编辑器应保留原始行号。`startLine` 和 `endLine` 从 0 开始，包含首尾行。多行语句的内容集中在首行，续行标记为 `isLineBreakHolder`，展示时可跳过。仅提取对白时仍应按命令类型过滤空行和注释。

### 其他方法

```js
const config = parser.parseConfig('Game_name:示例;\nGame_key:demo;');
console.log(config[0]); // { command: 'Game_name', args: ['示例'], options: [] }
const configText = parser.stringifyConfig(config);
const styles = parser.parseScssToOpenVNStyleObj('.title { color: red; }');
```

`stringifyConfig` 按配置项重新生成文本。样式方法返回 `classNameStyles` 和 `others`，适用于引擎样式提取，完整 Sass 编译请使用专门的编译器。

## 6. 独立使用时的注意事项

- **命令拼写**　未识别的命令头会按对白处理，并可能成为 `speaker`。解析成功并不代表脚本通过严格语法检查。
- **资源扫描**　传入 `undefined` 后，`assetsList`、`subSceneList`、`sentenceAssets` 和 `subScene` 都为空。启用扫描也不会检查文件是否存在。
- **引擎兼容**　解析器的默认命令表与引擎注册表有差异。例如默认表包含 `chooseLabel` 和 `if`，当前引擎未注册这两个命令。制作与引擎行为一致的编辑器时，应对照引擎适配层核对命令和默认推进规则。
- **验证改动**　在仓库根目录执行 `npm test` 运行解析器测试，执行 `npm run parser:build` 重新生成产物。再用独立项目验证导入和示例输出。
