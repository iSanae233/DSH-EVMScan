# 开发与验证

使用方法见 [中文说明](README_ZH.md)，版本变化见 [更新记录](CHANGELOG.md)。当前桌面验证环境为 macOS 上的 DeepSeek Harness 0.3.0-rc.3。支持范围以 [package.json](package.json) 的 `engines.dsh` 为准，声明的范围不代表每个版本都已实测。

## 本地检查

进入项目根目录，准备 Node.js 24 或 26、npm 和 tar。DSH 提供运行时的 React 与 Node.js。离线测试和打包不需要安装额外依赖，也不需要 API Key。

```sh
npm test
npm run package
```

[打包脚本](pack.mjs) 使用 npm 生成安装包，并逐项核对压缩包中的文件与源码。安装包包含中英文插件元数据（`locale/*.json`）、`package.json`、`README.md`、`README_ZH.md`、`docs/guide.zh.md`、`index.js`、`client.js`、`cordis.patch.yml`、`LICENSE` 和 英文和中文 README 各自引用的两张 PNG 截图。测试、开发文档及工作流只随源码分发。

在 macOS 上可从项目根目录校验产物。

```sh
(cd dist && shasum -a 256 -c SHA256SUMS)
```

安装测试使用 `dist/` 中的 `.tgz`。归档包含 README，单独更新说明也会改变安装包的校验值。

## GitHub Release 附件

每次发布时保留带版本号的安装包和 `SHA256SUMS`。另将同一个安装包复制为 `dsh-evmscan.tgz`，生成对应的 `dsh-evmscan.tgz.sha256`，将四个文件一起上传。README 中的 Latest 链接依赖这两个固定文件名。发布后通过固定链接下载并核对校验值。

## macOS 隔离试用

在项目根目录执行以下命令。临时配置仅作用于子 Shell，不会改写日常桌面配置。链接安装期间请保留源码目录。按 Ctrl+C 停止 Web 服务。

```sh
(
  set -e
  DSH="/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh"
  sandbox="$(mktemp -d)"
  export DSH_HOME="$sandbox/.dsh"
  "$DSH" web --help
  "$DSH" plugin --profile web add "link:$PWD"
  "$DSH" web
)
```

临时目录不会自动继承桌面配置中的模型凭证。侧栏查询可以独立验证，真实模型对话需要另行验证。联网测试只使用公开样例，避免将用户地址、密钥或私有会话写入测试、截图和日志。

## 修改时检查哪些文件

| 变更 | 同步检查 |
| --- | --- |
| 新网络或预设 | [index.js](index.js) 的网络、预设和固定 RPC， [client.js](client.js) 的浏览器域名、图标、分组与别名，[使用指南中的网络表](docs/guide.zh.md#网络目录) |
| 新查询类型 | 工具参数、侧栏入口、中英文标签、结果卡、数据来源、错误提示和示例 |
| 安装包内容 | [package.json](package.json) 文件清单、[pack.mjs](pack.mjs) 归档检查、[工作流](.github/workflows/ci.yml) 上传路径 |
| 修复或行为变化 | [test.mjs](test.mjs) 回归用例、[CHANGELOG.md](CHANGELOG.md) 及对应的用户说明 |

## 许可与截图

项目代码使用 [MIT 许可证](LICENSE)。请保留 README 中第三方图标的来源与许可。更新截图时使用公开样例，检查是否包含真实账户、会话、密钥或本机路径。新增或重命名截图时同步更新 README、package.json 和 pack.mjs 的文件清单。

## 手动验证建议

1. 用 README 中的公开地址查主网预设币，再切到 Base Sepolia，确认币种、合约输入和旧结果已重置。
2. 搜索非常用网络，确认选中后仍能浏览完整列表。多链对比选择同组的 2–4 条链。
3. 对照 ERC-20、ERC-721 和 ERC-1155。检查长编号、编号 0、零地址、自转、无符号资产、方向筛选、复制和清空筛选。
4. 检查窄窗口、深浅色、中英文和键盘操作。区分无记录、零余额、限额与服务失败。
5. 分开记录离线测试、真实数据快照、客户端实时查询和模型工具调用。记录验证版本及未覆盖项，避免把模拟结果当作线上结果。

## GitHub Actions

[ci.yml](.github/workflows/ci.yml) 配置了 push、pull request 和手动触发。测试矩阵覆盖 Ubuntu、macOS、Windows 与 Node.js 24、26。矩阵全部通过后，Ubuntu 使用 Node.js 24 构建并上传名为 `dsh-evmscan` 的 artifact，其中包含安装包和 SHA256SUMS。工作流不会发布到 npm 或创建 GitHub Release。

DSH 参考资料：[组合包开发](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/develop/basic/publish.zh.md) · [工具和客户端展示接口](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/cookbook/adding-a-tool.zh.md)
