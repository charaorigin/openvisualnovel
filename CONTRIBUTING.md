# 参与 OpenVN 开发

使用 Node.js 24，在仓库根目录运行 `npm ci`。创作作品请按照 [CLI 入门](docs/zh/docs/guide/quick-start.md) 创建独立项目。请附上复现脚本、预期结果、实际结果和验证环境。界面改动请附截图和测试语言。

## 本地验证

维护者发布新版本时，请先配置 npm 授权并核对版本号。发布正式 GitHub Release 后，[npm 发布工作流](.github/workflows/release-npm.yml)会自动构建、验收并发布主包。

运行 `npm run cli:prepare` 更新内置模板，`npm run cli -- init ../my-story` 在仓库外生成测试作品。使用 `npm run cli:test` 验证初始化和目录保护。在根目录运行 `npm pack` 打包主项目 `@charaorigin/openvn`，运行 `npm pack --workspace ./packages/cli` 单独打包 `@charaorigin/openvn-cli`。主包内置 CLI 与模板，用户只需安装 `@charaorigin/openvn` 即可使用 `openvn` 和 `openvn-cli` 两个等价命令。完整发布验证依次运行 `npm run release:stage`、`npm run release:pack`、`npm run release:smoke`。

官网依赖独立安装。在仓库根目录运行 `npm run docs:install`、`npm run docs:dev` 启动文档站点，用 `npm run docs:build` 和 `npm run docs:preview` 检查静态站点。引擎的浏览器联调与发布验证见[仓库测试说明](tests/README.md)。

提交前运行 `npm test` 与 `npm run build`。修改模板、预览协议或存档时，用原作品和原 Game_key 做回归测试，保留兼容用例与版权声明。修改依赖后在根目录运行 `npm install` 并提交更新的 `package-lock.json`。请勿提交构建目录、私人存档或未获许可的素材。
