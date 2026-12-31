# @charaorigin/openvn-builder

在作品目录执行 `npm install -D @charaorigin/openvn-builder`。将作品放在 `game/`，依次运行 `npx openvn-builder doctor`、`npx openvn-builder inspect --json` 和 `npx openvn-builder build --target project,web`。产物写入 `artifacts/`。Web 构建在临时副本执行 npm ci。也可以用 `import { build } from "@charaorigin/openvn-builder"` 后调用 `await build({ target: "web" })`。以下命令适用于源码工作区。

# OpenVN Builder 阶段实现记录

本记录覆盖开发手册 00–16 和第三阶段的 React 模板接入。支持 project、web、single-html、electron 和 android。各阶段实测与待验收项见下文。

## 快速使用

在仓库根目录使用 Node.js 24 和 npm 10。首次安装或 parser 源码更新后先编译解析器。

```sh
npm ci
npm run parser:build
npm run builder -- doctor
npm run builder -- inspect
npm run builder -- build --target project,web --dry-run
npm run builder -- build --target project,web
npm run builder:test
```

Android 调试包使用 `npm run builder -- build --target android --variant debug`。发行包必须先通过 `doctor` 的签名检查，再使用 `--variant release`。

只导出工程用 `--target project`，只发布网站用 `--target web`。自动化可运行 `npm run --silent builder -- inspect --json`，标准输出为单个 JSON，进度写入标准错误。

默认配置为仓库根目录的 `openvn.build.json`。用 `--config` 指定其他配置文件。输入、输出目录相对于配置文件所在位置解析。用 `--game-dir` 替换整份作品，用 `--output-dir` 指定独立输出目录。工程和网站的 archive 开关默认开启。

Electron 和 electron-builder 构建工具在 CI 中默认从官方源下载。本地构建（`CI` 未设置、为空或为 `false`）默认使用 npmmirror。可在 `openvn.build.json` 中将 `electron.chinaMirrors` 设为 `true` 或 `false` 覆盖默认值，或在单次命令追加 `--no-cn-mirrors` 关闭镜像。启用镜像时，设置 `ELECTRON_MIRROR` 或 `ELECTRON_BUILDER_BINARIES_MIRROR` 可分别替换对应镜像地址。

## 离线 Web 与静态 JS 分包

在仓库根目录执行以下命令。Windows PowerShell 也可以直接使用 `node packages/builder/bin/openvn-builder.mjs build --target web --static-js`。

```sh
npm run builder -- build --target web --static-js
```

独立安装时用 `npx openvn-builder build --target web --static-js`。也可以在 `openvn.build.json` 中设置 `"web": { "staticJs": true }`，或调用 `await build({ target: 'web', staticJs: true })`。此选项默认关闭，只影响 Web 目标。Electron 和 Android 仍使用常规 Web 基础包。

将 `web/` 整个目录交给玩家，或让玩家解压 `web.zip` 后双击 `index.html`。保留同级的 `content/` 目录。播放器、样式和清单已内嵌，剧情、图片、音频等资源按原有分包编码为 `content/<摘要>.js`，无需本地服务器。首次启动会读取所有分包并校验，之后复用 IndexedDB 缓存。Base64 使未压缩的分包文件增大约三分之一。请使用支持本地文件、IndexedDB、Web Crypto 和 DecompressionStream 的现代浏览器。自定义代码引用的外部网址仍需要网络。

在仓库根目录追加 `--game-dir examples/html/game` 可用 HTML 示例的作品数据构建 React + Pixi 播放器。用 `node packages/builder/test/e2e/static-js.mjs <构建目录>` 可验证《灯塔来信》的 ZIP 解压、离线启动和存读档。

## React 玩家与单 HTML 分发

模板只使用 React + Pixi。网页和单 HTML 从同一份作品生成资源清单与分包。准备单 HTML 时，将以下配置合并到 `openvn.build.json`，并替换为作品专用的 ID 和清单地址。

```json
{
  "product": {
    "id": "org.example.lantern"
  },
  "targets": ["project", "web", "single-html"],
  "singleHtml": {
    "ui": "react",
    "stage": "pixi",
    "manifestUrl": "https://cdn.example.org/lantern/content/manifest.json"
  }
}
```

在源码工作区运行 `npm run builder -- build --target project,web,single-html`，独立安装后使用 `npx openvn-builder build --target project,web,single-html`。只需一个目标时保留对应名称即可。

- 默认的 `web/` 可整体部署到 HTTPS 网站。保留原有 `game/` 与新生成的 `content/`，支持站点子目录。
- `single-html/player/index.html` 是交给玩家的单文件播放器。首次加载需要网络。清单地址必须是绝对 HTTPS URL，开发时允许回环 HTTP。
- 将 `single-html/content/releases/<摘要>/` 先上传到清单所在目录的 `releases/` 下，再切换 `manifest.json`。允许清单和每个分包匿名跨域读取，公开资源可用 `Access-Control-Allow-Origin: *`。
- 若脚本用变量指定文件，在作品根目录的 `dynamic-resources.json` 中列出全部候选文件。键由资源类别和原始表达式组成，值为该类别目录下的相对路径数组。例如背景表达式 `{bg}` 可使用以下声明。

```json
{
  "background/{bg}": ["bg.webp", "lantern.svg"]
}
```

在仓库根目录执行 `npm run test:e2e`，可用临时 HTTPS 服务验证加载恢复、剧情和分发。需要 OpenSSL、Chromium 或 Chrome 及空闲端口 42819。

## 实现位置与数据流

| 手册步骤 | 实现位置 | 当前行为 |
| --- | --- | --- |
| 00–01 基线 | `test/baseline.mjs`、`test/fixtures/` | 保存 demo 场景摘要、默认变体清单、公共文件差异及最小双结局作品 |
| 02–03 入口和配置 | `bin/openvn-builder.mjs`、`src/index.mjs`、`src/config/`、`schemas/config.schema.json` | CLI 和 Node API 共用配置、环境检查和任务计划 |
| 04 隔离 | `src/pipeline/workspace.mjs`、`snapshot.mjs`、`src/tools/` | 独占工作目录，复制选定作品，检查链接、名称冲突和文件摘要，清理前核对所有权 |
| 05–06 解析 | `src/analysis/` | 调用本地 parser，按场景相对路径保存语句、行号、引用、命令表差异及诊断 |
| 07 公共资源 | `packages/openvn/scripts/prepare-public.mjs` | 在临时目录生成默认变体，再补齐作者作品缺失的界面。同名变体保留作者文件 |
| 08 工程 | `src/targets/project.mjs` | 保留五份工作区源码、锁文件、授权、原作及索引。源码单目标不进行安装或网页编译 |
| 09–10 网站 | `src/targets/web-base.mjs`、`web.mjs` | 在副本安装依赖、重建 parser、装配 public、运行 TypeScript 和 Vite，检查资源及复制摘要 |
| 单 HTML 与资源分包 | `src/targets/single-html.mjs`、`content.mjs` | 和网页共用资源准备。校验分包长度、摘要及解压后的每个文件，检查播放器只有一个 HTML |
| 11–12 Electron | `templates/electron/`、`src/targets/electron.mjs` | 固定 `app://game/` 协议，复制 Web 基础包，先生成 `win-unpacked` 再封装 NSIS，交付目录版和安装包 |
| 调度与交付基础 | `src/pipeline/plan.mjs`、`run.mjs`、`report.mjs`、`publish.mjs` | 按依赖顺序运行，保留独立成功目标，生成报告与校验清单，最后整体改名发布 |

Node API 从 `openvn-builder` 导入 `doctor(options)`、`inspect(options, hooks)` 和 `build(options, hooks)`。可传入 `hooks.onProgress` 和 `hooks.signal`。参数错误抛出带 code 的异常。CLI 退出码 0 表示成功，1 表示任务失败或部分交付，2 表示配置或公共前置条件错误，130 表示取消。

## 怎样查看结果

每次运行生成独立的 `artifacts/<product.id>/<version>/<runId>/`。查看 `build-report.json` 的 status、tasks、targets 和 analysis.diagnostics。用 `checksums.sha256` 核对交付文件。

Windows 构建完成后，命令行会打印两个 EXE 的完整路径。进入交付目录的 `electron/win32-x64/`，双击 `app/<作品名>.exe` 直接运行，分发目录版时保留整个 `app/`。安装包为 `<作品名>-<版本>-Setup.exe`。自动化使用 `--json` 读取完整报告。

`artifacts/.work/<runId>/` 只存放临时文件。`state.json` 记录阶段与归属。Builder 提取所需原生模板后释放 `input/`，各目标从 `shared-web/` 读取站点，在 `targets/<目标>/` 构建，验证通过后移入 `staging/` 统一发布。失败或取消时，版本目录中还会保留 `diagnostics/failures.json`。它与报告一样属于诊断信息，不计入交付文件校验清单。

- `inspect` 写入 `analysis/`。索引内行号从 0 开始，诊断行号从 1 开始。导出工程已有的 `.openvn/index/` 可作为缓存，普通检查不会写回作者目录。
- `project/` 和 `project.zip` 包含可编辑工程。修改剧情时编辑 `packages/openvn/public/game/scene/` 下的文本。索引可重新生成。
- `web/` 和 `web.zip` 可用于静态托管。归档根目录包含 index.html。发布前需通过 HTTP 在目标路径验收。
- 明确缺失的场景会阻止网页编译，但可继续交付带诊断的工程。动态文件名与远程资源需另行核对。

## 早期阶段实测记录

下列 M1、M2 等记录保留当时的入口、命令与测试结果。第三阶段已改用 React 模板，当前启动流程和分发方式以上文为准。

环境为 Windows x64、Node.js 24.24.0、npm 10.9.2。机器默认 Node 23.8.0，验证使用独立 Node 24，未改变全局版本。

| 检查 | 结果 |
| --- | --- |
| 原构建基线 | 独立副本完成 npm ci、npm test 和 npm run build。35 项解析器测试通过，24 个默认变体通过生成器检查 |
| 引擎改造后 | npm run build 通过。原始 public 已包含同版本的默认变体，基线前后无字节差异 |
| Builder 测试 | 7 项通过，覆盖 CLI、配置、任务图、选项转义、缺失分支、嵌套同名场景、网站入口检查 |
| demo 检查 | 16 个场景。demo_escape.txt 与 function_test.txt 有 3 条非阻断提示。动态背景引用单列。命令表差异为 chooseLabel、if 和 __commment |
| 联合构建 | 运行编号 `2026-12-25T06-25-06-971Z-8e365c36`。共享 Web 编译执行一次，工程和网页目录、两份 ZIP 均生成，逐条读取归档并核对 SHA-256 |
| 整理代码后 | 再次运行 7 项测试与 inspect 通过。上面的联合构建早于最后的格式整理、测试文件和宿主脚本路径调整，不能作为最终源码发行包 |

重采集时在两个独立副本中分别保留构建前与构建后内容，执行 `node packages/builder/test/baseline.mjs <构建前根目录> <构建后根目录>`，审阅标准输出后再更新夹具。旧版生成器会清空默认界面目录，不能在作者唯一副本中执行。

## M1 补充实现与验收

本轮覆盖步骤 04–08。Windows x64、Node.js 24.24.0、npm 10.9.2 和本机 Chrome 下，默认测试 10 项全部通过，独立工程往返测试通过。前表中的 7 项为首次联合构建时的记录。

### 实现变更

- `src/pipeline/snapshot.mjs` 在复制结束后复核文件清单、时间戳、大小及文件标识，发现变化后重试一次。
- `src/pipeline/plan.mjs` 在编译依赖写入工作副本前封存源码。即使传入 `--target web,project`，源码导出步骤仍先执行。
- `schemas/project.schema.json` 和 `schemas/scene-index.schema.json` 定义工程描述与索引格式。复用索引前校验结构、来源、文件摘要、解析器和指令配置。缓存不存在或 JSON 损坏时从原文重建。
- `test/integration/` 增加目录链接、并发取消、同名作者界面和独立界面检查。缺失的内置变体会补齐，损坏的作者变体会报错。

### 复验方式

在已完成 npm ci 的根目录执行以下 PowerShell 命令。往返测试需要可用的本机 Chrome 和空闲的回环端口 31743。若已安装 Playwright 自带 Chromium，可省略浏览器环境变量。

```powershell
npm run parser:build
npm run builder:test
$env:OPENVN_BROWSER = 'chrome'
npm run test:project --workspace ./packages/builder
```

`test/e2e/project-roundtrip.mjs` 在系统临时目录准备作品，使用带空格和中文的路径解压 ZIP。测试结束后回收临时副本。每次运行包含以下断言。

| 验收项 | 实测结果 |
| --- | --- |
| 工程字节一致性 | 解包后逐文件摘要与导出目录一致，原作中的 BOM、CRLF、空行、转义符、嵌套同名场景均保留 |
| 独立启动 | 解包目录执行 npm ci 和 npm run dev 成功。Chrome 点击启动、简体中文、开始游戏后出现功能测试选项，并检测到作者自定义标题脚本 |
| 开发刷新 | 修改副本中的中文场景后浏览器重新加载，HTTP 返回更新后的原文。作者标题 JS、样式及清单摘要不变 |
| 增量与完整重建 | 16 个 demo 场景加 1 个嵌套样例。只修改 1 份后复用 16 份。移走旧索引后重建 17 份，全部分析文件摘要与增量结果一致 |
| 再次导出 | 使用解包工程自身的 Builder 成功导出工程，未递归包含旧产物、根依赖或开发缓存，测试原作摘要未变 |

## M2 共享 Web 构建与生产站点验收

步骤 09–10 已完成。本轮在 Windows x64、Node.js 24.24.0、npm 10.9.2 和 Chrome 下运行，解析器 35 项、Builder 15 项、浏览器 6 组场景及 3 项失败注入均通过。

### 实现与修复

- `src/targets/web-base.mjs` 在安装前检查公共入口。完成依赖安装、parser 摘要复核、公共目录装配、类型检查和 Vite 打包后，将产物交给 `src/targets/validate-web.mjs`。联合构建只执行一次 Web 基础编译。
- 发布前逐文件核对装配目录和站点中的公共资源。按实际大小写检查 HTML、CSS 字体及 manifest 图标路径，检查相对宿主脚本、引擎版本、已知构建目录路径和私有文件。站点复制与 ZIP 解包后再次核对 SHA-256。
- `src/pipeline/snapshot.mjs` 支持同一文件作为工作区夹具和外部作品输入。`src/pipeline/publish.mjs` 对短暂文件占用有限重试，遇到已存在的交付目录直接报错。
- 引擎的 `scripts/prepare-public.mjs` 仅在临时副本补齐缺失的空样式表和动画表。精简作品不再因这两项默认请求产生 404，作者已有文件保持不变。
- 引擎的 `src/Core/controller/storage/storageController.ts` 在重读存储时保留当前配置，避免首次切换菜单时旧数据覆盖流程图开关。剧情脚本管理的全局变量沿用存档值。

### 验收结果

| 场景 | 结果 |
| --- | --- |
| root | 根路径启动、简体中文、手电分支通过。首页、配置、入口、宿主脚本响应正文与 MIME 正确，缺失文件返回 404 |
| nested | 将 web.zip 解压到中文目录，挂载在 `/games/demo/`，上山分支通过，标题与选择界面的动态模块和样式加载成功 |
| features | 进入功能测试，显示 Lip Sync Animation Test 选项。未逐项执行所有功能示例 |
| storage | 第一条对白手动存档，第二条对白快速存档。重新打开同一来源后继续游戏返回第二条，手动读档恢复第一条，流程图显示已解锁的中文节点 |
| update | 从 project.zip 解压独立工程，修改中文首句、带空格的背景路径、标题组件、HTML 标记和 JS 入口后重建。在同一 HTTPS 来源确认旧哈希资源已缓存，切换版本后新 HTML、脚本、对白、标题按钮和背景均生效。原作及首版站点摘要未变 |
| external | 单独构建精简作品《岔路》，确认标题和入口独立，未带入 demo 背景，旧式模板回退到内置界面，向右分支到达结局 |
| 失败注入 | 删除模板、引入类型错误、引用缺失的模块入口分别定位到 public、typescript、vite。三个用例均跳过 Web 发布，交付文件列表为空 |

6 组浏览器场景均未建立 WebSocket，未发现未预期的请求错误。控制台另有 PixiJS 弃用提示。测试限制页面请求到本地来源，未验证无服务器时的完整离线运行，也未覆盖其他浏览器。

### 复验方式

在仓库根目录执行以下 PowerShell 命令。需要本机 Chrome 或 Playwright Chromium。两版本 HTTPS 测试需要 PATH 中有 OpenSSL。测试用的 `openvn.test` 只在临时浏览器进程中映射至回环地址，证书随临时目录回收。

```powershell
npm ci
npm run parser:build
npm test
npm run builder:test
npm run test:web-failures --workspace ./packages/builder

$env:OPENVN_BROWSER = 'chrome'
$first = npm run --silent builder -- build --target web,project --json | ConvertFrom-Json
$external = npm run --silent builder -- build --target web --game-dir packages/builder/test/fixtures/minimal --json | ConvertFrom-Json
node packages/builder/test/e2e/web-rebuild.mjs $first.output
$second = Get-ChildItem "artifacts/rebuild/$($first.runId)" -Recurse -Filter build-report.json |
  Sort-Object LastWriteTime -Descending | Select-Object -First 1
node packages/builder/test/e2e/web-preview.mjs $first.output $second.DirectoryName $external.output
```

只传首版目录可执行基础浏览器测试。第二个参数启用 HTTPS 更新，第三个参数增加外部作品验收。优先使用当前工作区的测试脚本。

### 本次运行记录

| 对象 | 相对仓库根目录的位置 |
| --- | --- |
| 联合构建 | `artifacts/com.example.openvndemo/0.1.0/2026-12-25T07-00-20-457Z-1d32ba85/` |
| 编辑副本重建 | `artifacts/rebuild/2026-12-25T07-00-20-457Z-1d32ba85/com.example.openvndemo/0.1.0/2026-12-25T07-02-08-235Z-722b53c2/` |
| 独立外部作品 | `artifacts/com.example.openvndemo/0.1.0/2026-12-25T07-13-53-505Z-abfab972/` |
| 请求与控制台日志、站点清单和 7 张截图 | `artifacts/preview/2026-12-25T07-00-20-457Z-1d32ba85/` 下的 browser.json、site.json 和 PNG 文件 |

以上路径均为本机测试产物，未纳入版本控制。联合构建的 project.zip 是本轮测试输入，早于精简作品补齐逻辑、最终测试脚本和本次文档更新。阶段结束后未重新打包。

## M3 Windows

宿主固定来源 app://game/，按产品 ID 隔离用户目录。模板锁定 Electron 41.0.0、electron-builder 26.8.1。可用 ELECTRON_MIRROR 指定下载镜像。先在隔离数据目录执行隐藏窗口启动检查，再打包 NSIS。当前只生成未签名测试包。

## M4 Android

Windows 或 Linux 使用 Node 24、JDK 21、Android SDK Platform 35 和 Build Tools 35.0.0。设置 ANDROID_HOME 或 ANDROID_SDK_ROOT。模板锁定 Capacitor 7.6.11、AGP 8.7.2、Gradle 8.11.1，最低 API 23，目标 API 35。doctor 检查 Wrapper JAR，Wrapper 校验 Gradle 发行包。

```sh
node packages/builder/bin/openvn-builder.mjs doctor --target android
node packages/builder/bin/openvn-builder.mjs build --target android --variant debug
node packages/builder/bin/openvn-builder.mjs doctor --target android --variant release
node packages/builder/bin/openvn-builder.mjs build --target android --variant release
```

- 从快照复制宿主，固定 WebView 来源为 https://localhost。只在副本设置应用名称、标识、版本和运行标志。Activity 保留模板的 Java namespace，安装标识由 applicationId 设置。
- 使用本地 Capacitor CLI 同步，调用 Gradle Wrapper 的 Java 入口。只接受 output-metadata.json 声明的单一 APK。aapt 检查标识、版本、目标 API 和调试标志，apksigner 验签并读取证书 SHA-256。交付目录只包含通过校验的 APK。
- 发行任务需要 OPENVN_KEYSTORE、OPENVN_ALIAS、OPENVN_STORE_PASSWORD、OPENVN_KEY_PASSWORD。另需独立记录的 OPENVN_CERT_SHA256（64 位十六进制）及 OPENVN_PREVIOUS_CODE（首次发行用 0）。android.versionCode 必须递增。
- 设备验收需在模拟器和真机分别记录系统和 WebView 版本。断网启动后检查分支、音视频、横屏、触控和后台恢复。版本 A 保存普通档和快速档后，用 `adb install -r B.apk` 覆盖安装同标识同签名且版本码更高的 B，核对旧档和流程图。

## M5 调度、报告和 CI

- 每次构建只执行一次 web-base。运行目标各自复制站点。取消会中止受控子进程并保留已完成目标。报告通过 schemas/report.schema.json 校验，产物路径相对交付根目录。
- .github/workflows/builder.yml 在 PR 和 main 上检查并构建源码与站点。在 main 手动运行才启用 Windows 和 Android 调试任务。选择 release 才会额外进入 android-release 环境。需在 GitHub 为该环境配置保护规则、审核人、OPENVN_KEYSTORE_BASE64 和三项签名凭据 secrets，指纹和上次版本码用环境 vars。工作流只上传 CI 工件。
- bin/ci.mjs 校验提交、引擎版本、根配置、Web ZIP 摘要和解压清单。collect 在上游失败时仍尝试汇总，核对每个 ZIP 的文件和原生工件。缺失目标或检查失败都会令汇总任务失败。
- 用 `node packages/builder/test/e2e/android-sync.mjs <源码与网站联合构建目录>` 验证 Capacitor 同步。用 `node packages/builder/test/e2e/android-signing.mjs <包含 transfer.json 和 web.zip 的目录>` 验证发行签名和损坏检测，临时证书与测试 APK 在结束后删除。

### 本机验证

Windows x64、Node 24.24.0、JDK 22.0.1。临时 SDK 位于 artifacts/m5-local/sdk，未修改系统环境。运行 2026-12-25T07-46-09-767Z-dbcff060 在缺少 SDK 时保留源码和网站，Android 标记失败。运行 2026-12-25T07-53-22-200Z-e3d2bcd8 生成共享 Web ZIP 并通过本地 collect 核对。运行 2026-12-25T07-59-28-193Z-146065c0 使用该 ZIP 生成调试 APK，包名 com.example.openvndemo，版本 0.1.0，版本码 1。上述工程 ZIP 早于后续工具调整。

GitHub 托管运行、真实发行证书、模拟器与真机、Windows 干净机器和覆盖安装均待验收。

Builder 22 项、解析器 35 项通过。真实 Gradle release 构建使用一次性证书，通过指纹比对和篡改后拒绝验签测试，测试包和密钥已清理。未使用正式发行凭据。

Windows 运行 2026-12-25T08-18-38-712Z-57a06a91 生成目录版和 NSIS，核对产品名及 0.1.0 版本。构建中的启动检查通过，交付后独立检查首次超时，重试通过。仅检查配置加载、引擎挂载和运行标志，未验证安装和存档。下载使用 ELECTRON_MIRROR 和 ELECTRON_BUILDER_BINARIES_MIRROR，Windows 程序使用默认图标。

本机汇总在 artifacts/m5-local/summary.json，使用本地标记 local-m5 代替 Git 提交。源码、网站、Android 调试和桌面产物复核通过。以上测试产物均在 artifacts 下，不作为正式发布。
