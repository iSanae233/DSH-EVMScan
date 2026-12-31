# DSH EVMScan

[English](README.md) · **简体中文**

[![测试与打包](https://github.com/iSanae233/DSH-EVMScan/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/iSanae233/DSH-EVMScan/actions/workflows/ci.yml) · [MIT 许可证](LICENSE)

EVMScan 是 [DeepSeek Harness（DSH）](https://github.com/deepseek-ai/deepseek-harness) 的只读区块链浏览器插件。你可以在侧栏查余额，也可以在对话中让模型帮你看懂一笔交易、追踪代币或 NFT 的转账记录。无需连接钱包，默认无需 Etherscan API Key。

![EVMScan 侧栏中已选 Ethereum，展开币种列表并选中 USDC](docs/images/workbench.png)

*截图使用插件组件和公开样例数据独立渲染，省略了 DSH 外框。*

默认跟随 DSH 界面语言。点击右上角的语言按钮，展开后可选 **跟随 DSH**、**English** 或 **中文**。侧栏和对话卡片共用本地偏好。DSH 使用其他语言时，插件显示英文。

## 安装

DSH 兼容范围为 `>=0.3.0-rc.3 <0.4.0 || >=0.4.0-rc.2 <0.5.0`。安装和工具注册测试覆盖 0.3.0-rc.3 与 0.4.0-rc.2。

### 安装最新版

使用 DSH CLI 时，可直接从 GitHub 安装，无需手动下载安装包。

```sh
dsh plugin add https://github.com/iSanae233/DSH-EVMScan/releases/latest/download/dsh-evmscan.tgz
```

首次安装时，Latest 链接指向最新稳定版。DSH 不会自动更新已安装的 `.tgz`。升级时建议使用[最新发行页](https://github.com/iSanae233/DSH-EVMScan/releases/latest)中带新版本号的安装包，避免复用缓存。

### DSH 桌面客户端

1. [下载最新版安装包](https://github.com/iSanae233/DSH-EVMScan/releases/latest/download/dsh-evmscan.tgz) · [SHA-256 校验文件](https://github.com/iSanae233/DSH-EVMScan/releases/latest/download/dsh-evmscan.tgz.sha256)
2. 将 `.tgz` 保存在 DSH 能长期读取的目录，无需解压，也无需安装 npm。
3. 在 DSH 打开 **插件 → 已安装 → 添加插件**，填入 `.tgz` 的绝对路径，点击 **安装 → 立即启用**。在左侧栏找到带柱状图的放大镜图标，点击 **DSH EVMScan**。

<details>
<summary>从源码构建安装包</summary>

准备 Node.js 24 或 26、npm 和 tar，在项目根目录运行以下命令。

```sh
npm test
npm run package
```

构建完成后，`dist/` 目录中会生成安装包和 `SHA256SUMS`。按第 3 步安装其中的 `.tgz`。

</details>

## 第一次查询

**在侧栏查余额**，依次选择 **币种查询 → 主网 → Ethereum**，粘贴下面的公开地址。点击已选网络旁的 **币种**，选择 **USDC**，再点击 **查询**。

```text
0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045
```

结果中可以看到余额、代币合约和区块号。想试试测试币，可以切换到 **测试网**，搜索 `84532`（Base Sepolia），再选一次 USDC。切换网络后会选中该链的默认币种，未设置时选中原生币。

**在对话中查询**，可以在同一会话里依次发送下面两条消息。模型可调用 `evmscan_lookup` 获取链上数据。

> 请用 EVMScan 查询 Ethereum 主网地址 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 的 USDC 余额，列出合约地址和区块号。

> 再查一下这个地址在 Ethereum 上最近的 ERC-721 转账。哪些 NFT 转入了，哪些转出了？请附上合约地址和 Token ID。

## 地址簿与常用设置

- **地址簿**　输入公开地址，打开「地址簿」添加备注并收藏。再次选择地址后可修改备注或取消收藏。选择地址只会填入输入框，不会自动查询。
- **最近查询**　默认关闭。开启后最多保留 10 个成功查询的地址，可以逐条删除或清空。关闭时会清空记录，收藏仍保留。
- **置顶网络**　选择一条网络后点击「置顶网络」，它会排在所属主网或测试网分组的前面。
- **默认币种**　选中预设代币后点击「设为默认」。每条链单独保存，也可恢复为原生币。自定义合约不会自动保存。

这些设置保存在当前客户端的本地存储中。共用同一浏览器配置和站点的人可能看到收藏与备注，请勿填写敏感信息。地址簿不会发送给模型，提交查询时只发送查询所需的参数。

## 可以查什么

按网络名称或 Chain ID 搜索 **30 个主网和 25 个测试网**。各网络可用的查询功能取决于数据服务的覆盖范围。

| 想了解什么 | 怎么查 |
| --- | --- |
| 地址里有多少币？ | 在「币种查询」查看原生币，选择 USDT、USDC 等预设币种，或在支持的网络手动填写 ERC-20 合约。 |
| 同一地址在不同链上各有多少余额？ | 用「多链对比」比较 2–4 条链的原生币余额。部分网络还可查看最近 64 个区块的余额趋势。 |
| 这个地址最近有哪些活动？ | 用「地址概览」查看近期交易，或查询 ERC-20 持仓和各类转账记录。默认保留较少条数（普通交易 5 条、转账 10 条），侧栏可点击「加载更多」翻页。 |
| 交易成功了吗？ | 在「交易解析」粘贴交易哈希，查看执行状态、可解码的调用参数和执行费。 |
| 合约是否已验证？ | 在「合约信息」查看验证状态与编译器信息，也可在对话中读取已验证的源码或 ABI。 |

### 看懂转账记录

**ERC-20** 看转了多少代币。**ERC-721** 用合约地址和 Token ID 区分每一件 NFT。**ERC-1155** 还会显示同一编号转了多少份。

![ERC-721 转账卡片展示转入、销毁、Token ID 和合约地址](docs/images/nft.png)

按收发方向筛选，或输入 `#1946` 搜索 NFT 编号。点击记录可以展开并复制完整地址，也可以跳转到区块浏览器核对交易。筛选只处理已加载的记录，仅凭转账历史无法确认当前所有权。

## 数据与隐私

侧栏和对话卡片都能查看持仓列表、余额趋势图和交易关系。卡片按本地时间显示首次查询时间，复用结果时标注「缓存」。有明确区块高度时显示区块号，交易历史和账户代码可能来自不同快照。

查询上限、缓存和数据源可通过 [插件配置](docs/guide.zh.md#插件配置) 调整。接入工具时请读取 v2 JSON 的 `data` 和 `meta`，旧对话卡片仍可回放。工具分页使用 `page`/`limit`（转账与地址普通交易，最多 20 页、每页最多 50 条）与 `cursor`（Blockscout 持仓）。

展开查询框下方的 **查询说明**，可以查看数据会发送到哪些服务，以及当前的 Etherscan 模式。**Etherscan Keyless** 表示使用默认免密钥服务，**Etherscan API** 表示 DSH 已读取你配置的密钥。

- **只输入公开地址和交易哈希。** 请勿输入私钥或助记词。EVMScan 无法签名或广播交易。
- **地址概览与合约摘要**会在支持的网络上通过公共 RPC 检查字节码。识别到 [EIP-7702](https://eips.ethereum.org/EIPS/eip-7702) 委托时可打开委托目标。委托标记不能证明账户归属、目标安全性或源码验证状态。空代码显示为「无字节码」。
- 各页分别查询，新增交易可能改变分页位置。同一交易能产生多条相同转账，缺少日志序号时会保留可能重复的记录。展开查询详情可查看各页原始结果。
- **持仓**在 Ethereum、Optimism、Polygon、Base、Arbitrum One 支持 Blockscout 分页，首页访问受限时改查预设代币。侧栏每次查询最多显示 1,000 条记录。BNB Smart Chain、Avalanche 和 14 个测试网直接查询预设代币。结果包含零余额，未查到的代币余额未知。
- 侧栏和对话工具合并同时发起的相同请求，成功结果默认仅在进程内存中复用最多 10 秒，最多 32 条。失败和部分持仓结果不缓存；仅可选的账户代码检测超时不会阻止主数据缓存。
- 查询会将地址、交易哈希等参数发送给 Etherscan、Blockscout 或公共 RPC。Etherscan 查询失败时，7 个主网和 25 个测试网可通过 RPC 重查原生币余额，上述 5 个网络还会尝试通过 Blockscout 获取近期交易。对话中的查询和结果可能保留在 DSH 历史及模型上下文中。
- 遇到限流时，可以稍后重试或打开区块浏览器核对。查询失败不代表余额为零。如需使用自己的额度，优先使用宿主凭据 `evmscan/etherscan`，也可在 DSH 宿主环境中设置 `EVMSCAN_ETHERSCAN_KEY` 并重启 DSH。请勿将密钥粘贴到对话中。

[使用指南与网络目录](docs/guide.zh.md) · [贡献指南](https://github.com/iSanae233/DSH-EVMScan/blob/main/CONTRIBUTING.md) · [更新记录](https://github.com/iSanae233/DSH-EVMScan/blob/main/CHANGELOG.md)

## 许可证与致谢

项目采用 [MIT 许可证](LICENSE)。网络和币种图标来自 [Web3Icons](https://github.com/0xa3k5/web3icons)（`@web3icons/core` 4.0.62）及 ethereum-lists 的 [BitTorrent Chain](https://github.com/ethereum-lists/chains/blob/master/_data/icons/bttc.json) 和 [MemeCore](https://github.com/ethereum-lists/chains/blob/master/_data/icons/memecore.json) 清单。第三方品牌标识的权利归各自权利人所有。详见 [Web3Icons 许可声明](README.md#license-and-credits)。
