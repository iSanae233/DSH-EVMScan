# 开发与验证

使用方法见 [中文说明](README_ZH.md)，版本变化见 [更新记录](CHANGELOG.md)。支持范围以 [package.json](package.json) 的 `engines.dsh` 为准，声明的范围不代表每个版本都已实测。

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

## 宿主与数据源检查

- DSH Compatibility 在 push、PR 或手动运行时，分别使用官方 CLI 0.3.0-rc.3 和 0.4.0-rc.2。打包后可运行 `DSH_BIN=/absolute/path/to/dsh bash tests/dsh-compat.sh`。脚本使用临时 HOME，启动本机回环 Web 服务，验证工具注册及无效输入拒绝，无需模型密钥。
- Live API Tests 每周二 UTC 04:17 或手动运行。执行 `node --test tests/live.mjs` 会将 README 中的公开地址发送到真实数据源。主数据源不可用时，即使回退成功也会报告失败并打印预设覆盖率。该检查独立于发布流程。
- 本地打包与自动发布使用相同的 `npm run package`。兼容性工作流独立运行，推送正式标签前应确认对应提交通过。

## GitHub Release 附件

发布前更新 `package.json` 和 CHANGELOG。推送匹配包版本的正式标签（如 `v1.7.0`）将触发公开发布。工作流核对构建产物的 `SHA256SUMS`，保留带版本号的安装包，另生成 `dsh-evmscan.tgz`、`dsh-evmscan.tgz.sha256`，将四个文件一起上传。README 中的 Latest 链接依赖这两个固定文件名。发布后通过固定链接下载并核对校验值。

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

## 前端交互测试

在项目根目录执行以下命令。浏览器依赖只安装到测试项目，不会随插件分发。

```sh
cd tests/frontend
npm ci --ignore-scripts
npx --no-install playwright install --only-shell chromium
npm test
```

如已安装 Google Chrome，也可以跳过浏览器下载，在 macOS 或 Linux 上运行 `PW_CHANNEL=chrome npm test`。

Playwright 挂载实际的 `client.js` 和 React 组件，模拟 DSH 插槽。网络目录由插件的本地接口生成，链上查询使用固定响应，不需要 API Key。测试覆盖 360、390、768、1100 像素宽度，检查键盘焦点、语言切换、地址簿、网络与币种偏好、单链重试和 NFT 筛选。正式 DSH 客户端和真实数据源仍需单独验证。

## GitHub Actions

[ci.yml](.github/workflows/ci.yml) 配置了 push、pull request 和手动触发。测试矩阵覆盖 Ubuntu、macOS、Windows 与 Node.js 24、26。Frontend Tests 与测试矩阵并行运行，失败时保留截图和 Playwright trace 7 天。两者全部通过后，Ubuntu 使用 Node.js 24 构建并上传名为 `dsh-evmscan` 的 artifact，其中包含安装包和 SHA256SUMS。分支推送、PR 和手动运行不会创建 Release。只有匹配包版本的正式标签推送会进入有写权限的发布任务。所有任务均不发布到 npm。

DSH 参考资料：[组合包开发](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/user/develop/basic/publish.zh.md) · [工具和客户端展示接口](https://github.com/deepseek-ai/deepseek-harness/blob/master/docs/cookbook/adding-a-tool.zh.md)

## v2 结果契约

两版 DSH 兼容性任务的 `DSH_SCHEMA_MODULE` 指向对应 CLI 的 `@deepseek-ai/dsh-tools/lib/index.js`。测试用宿主的 `validateJsonSchemaValue` 校验十种结果。普通 `npm test` 只需 Node.js，检查同一组键、类型样例、凭据隔离和缓存行为。兼容性探针通过临时用户补丁关闭 RPC，确认趋势请求在发出前返回 422。

用 `gpt-tokenizer@3.4.0` 的 `o200k_base` 对未发布的 1.7.3 与 1.8.0 比较。主描述由 336 降至 74 tokens，`JSON.stringify({description,parameters})` 由 1079 降至 389。单独序列化的输出 schema 由 14 增至 1445。此度量仅供比较，不能推算 DeepSeek 模型实际计费或整个请求的长度。
