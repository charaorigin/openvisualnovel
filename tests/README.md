# 仓库级测试

仓库根目录的 tests/ 放置需要协调多个工作区、需要以独立消费者视角验收发行包，或必须跨包共享浏览器运行环境的用例。目录按被验证的边界组织。

| 目录 | 用途 |
| --- | --- |
| tests/react/ | React 宿主接入真实 Engine 的浏览器联调配置和会话断言 |
| tests/npm/ | 在干净目录安装发行包，用 CLI 创建、编译、预览独立作品，检查保存后刷新和 Builder 导出重建 |
| tests/support/ | 玩家测试共用的 HTTPS 资源站、浏览器操作和剧情断言 |
| tests/e2e/ | 真实玩家的加载与重试、剧情与存档、单 HTML 分发测试 |

## 包内测试

只覆盖单个包并可单独从该包运行的用例留在 packages/<包>/test/。包括单元、组件、包内集成、包内浏览器用例，以及测试宿主和夹具。模板和 Builder 集成测试会先构建需要的工作区。Engine 的测试只使用 Engine 工作区里的代码和测试文件。React 的宿主默认通过本地模拟会话运行浏览器测试，因此独立复制 React 工作区仍可验证界面行为。

仓库根目录的 npm test 调度 Parser、Engine、React 和 OpenVN 模板的快速测试。浏览器用例分别运行 npm run test:browser --workspace ./packages/engine 与 npm run test:browser --workspace ./packages/react。Builder 用例运行 npm run builder:test。详细分类与命令见[开发计划测试章节](../docs_local/refactor/dev/README.md#测试组织与执行)。

## React 与 Engine 联调

[联调宿主](react/main.tsx)通过两个工作区的公开包名装配 React 组件和真实 Engine。[会话工厂](react/session.ts)提供独立剧本和输入规则。每个用例都会检查真实场景 ID，宿主没有模拟会话回退。

| 联调用例 | 验证内容 |
| --- | --- |
| [session.spec.ts](react/session.spec.ts) | 条件选择、过期请求、存档改选、快存快读、回看回溯 |
| [interaction.spec.ts](react/interaction.spec.ts) | 双会话隔离、弹窗暂停恢复、输入法组合与校验、对白补全 |
| [legacy.spec.ts](react/legacy.spec.ts) | 两种协议样本的旧回调在读档后失效、组件加载与渲染失败时保留选择 |

在仓库根目录执行以下命令。

~~~powershell
npm run test:react-integration
~~~

根命令构建 Engine 和 React，再通过 [Playwright 配置](react/playwright.config.mts)启动本目录的 Vite 页面，只收集 `tests/react` 内的用例。默认端口为 42720，可用 `OPENVN_TEST_PORT` 覆盖。包内模拟测试使用独立的 42719 端口。CI 分别运行两套命令。

新增跨工作区联调用例时放入此目录下相应的领域子目录，并由根命令调度。单包断言仍保留在所属工作区，不复制模拟数据，也不让模块测试依赖仓库根目录的联调夹具。

## React 玩家端到端测试

在根目录执行 `npm run test:e2e`。需要 PATH 中的 OpenSSL、Playwright Chromium 或本机 Chrome，以及空闲的回环端口 42819。首次构建会在隔离副本安装依赖。

[测试准备](e2e/setup.mjs) 生成临时证书，用 Builder 构建 `web` 与 `single-html`，结束后清理临时目录。若需复用构建结果，同时设置 `OPENVN_SITE` 和 `OPENVN_CERT`。前者指向包含两个目标的目录，单 HTML 需配置 `https://127.0.0.1:42819/content/manifest.json`。后者指向存放 `test.key`、`test.crt` 的目录。

| 用例 | 验收内容 |
| --- | --- |
| [story.spec.ts](e2e/story.spec.ts) | 两条剧情分支、回看、快存快读、跨刷新继续、普通档和流程图 |
| [loading.spec.ts](e2e/loading.spec.ts) | 尾包延迟、取消、损坏重试、复用有效包和加载后断网 |
| [delivery.spec.ts](e2e/delivery.spec.ts) | 中文空格路径、本地 HTML、HTTPS、缺少跨域响应头后的恢复和请求范围 |

## 发布验收

tests/npm/smoke.mjs 先安装主包，验证两个 CLI 命令、作品初始化、编译、预览和热更新。完整流程还会将主包和 CLI、Parser、Template、Builder 共五个归档装入隔离项目，检查类型和各包入口，最后导出工程并在移动后的目录重建网页。只验收主包可用 `npm run release:smoke -- --cli`。正式发布步骤见 [npm 发布工作流](../.github/workflows/release-npm.yml)。

发布验收会写入根目录忽略的 artifacts/，也会重建 Parser 产物。不要将它作为日常单测执行。在隔离的干净仓库副本中运行以下根命令：

~~~powershell
npm run release:stage
npm run release:pack
$env:OPENVN_BROWSER = 'chrome'
npm run release:smoke
~~~

上例使用本机 Chrome。也可以改用 `npx playwright install chromium` 安装浏览器，并省略 `OPENVN_BROWSER` 设置。Smoke 测试建立临时 npm registry 来安装本地 tarball，运行环境需允许回环 HTTP 请求。临时安装项目建在系统临时目录并在退出时删除。以上命令不执行 npm 发布操作。

## Builder 导出快照

packages/builder/src/pipeline/snapshot.mjs 将明确列出的根级清单、React 联调、玩家用例和共用辅助文件，以及已允许的包源码放入导出快照。scripts/npm/stage.mjs 把相同根级文件放进发布包附带的源码归档。新增联调文件时，将文件路径加入 `workspaceRootFiles`。Builder 快照测试检查导出工程是否包含本目录的配置、宿主、剧本和用例。

修订根级测试路径时，同时检查根命令、CI、Builder 快照、npm 源码归档和本文档。scripts/npm/ 留给打包与暂存工具，实际验收测试位于 tests/npm/。
