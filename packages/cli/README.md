# @charaorigin/openvn-cli

使用 Node.js 24 LTS 和 npm 安装 `@charaorigin/openvn` 后，`openvn` 和 `openvn-cli` 两个命令均可直接使用。

~~~sh
npm install -g @charaorigin/openvn
openvn --version
openvn init my-story
cd my-story
openvn install
openvn dev
~~~

`openvn init` 将《灯塔来信》复制到新的独立项目，也支持在空目录中执行 `openvn init .`。已有文件不会被覆盖。作品名称和存档键在 `public/game/config.txt`，剧本入口是 `public/game/scene/start.txt`。项目使用独立的存档键和产品 ID。迁移已有作品时保留旧标识。

| 命令 | 用途 |
| --- | --- |
| `openvn install` | 安装当前作品的依赖 |
| `openvn dev` | 开发预览，保存后自动刷新，默认端口 3000 |
| `openvn typecheck` | 检查 TypeScript |
| `openvn build` | 检查类型并生成静态网站 `dist/` |
| `openvn preview` | 本地预览已编译的网站，默认端口 4173 |
| `openvn doctor` | 检查构建环境 |
| `openvn inspect` | 检查剧本与资源 |
| `openvn export --target project,web` | 使用标准玩家导出可编辑工程和网页 |

在作品根目录运行命令。两种预览均支持 `--port`，例如 `openvn dev --port 3100`。按 Ctrl+C 停止服务。保留项目的 `vendor/`、`scripts/` 和配置文件。修改作品的 `src/` 后，使用 `openvn build` 发布自定义玩家。
