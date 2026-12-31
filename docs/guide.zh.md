# EVMScan 使用指南

[中文首页](../README_ZH.md) · [English](../README.md) · [工具参数](#工具参数) · [常见问题](#常见问题) · [网络目录](#网络目录)

## 安装与升级

### 安装最新版

使用 DSH CLI 时，可直接从 GitHub 安装，无需手动下载安装包。

```sh
dsh plugin add https://github.com/iSanae233/DSH-EVMScan/releases/latest/download/dsh-evmscan.tgz
```

首次安装时，Latest 链接指向最新稳定版。DSH 不会自动更新已安装的 `.tgz`。升级时建议使用[最新发行页](https://github.com/iSanae233/DSH-EVMScan/releases/latest)中带新版本号的安装包，避免复用缓存。

### DSH 桌面客户端

1. [下载最新版安装包](https://github.com/iSanae233/DSH-EVMScan/releases/latest/download/dsh-evmscan.tgz) · [SHA-256 校验文件](https://github.com/iSanae233/DSH-EVMScan/releases/latest/download/dsh-evmscan.tgz.sha256)
2. 在 DSH 打开 **插件 → 已安装 → 添加插件**，填写 `.tgz` 文件的绝对路径。
3. 点击 **安装 → 立即启用**。从左侧打开 **DSH EVMScan**。默认使用免密钥服务，侧栏查询无需向模型发消息。

升级前保留原安装包。如果客户端提示同名插件已安装，先卸载旧版，再按上述步骤安装新版。早期的 `dsh-chainlens` 是独立插件，旧提示词中的 `chainlens_lookup` 需改为 `evmscan_lookup`。

## 第一次查询

以 Ethereum 主网的 USDT 余额为例，使用这个公开示例地址即可试用。

```text
0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045
```

1. 保持 **币种查询**，选择 **主网 → Ethereum**。确认「已选」显示 `Ethereum #1`。
2. 在「公开地址」粘贴示例地址。点击已选网络旁的 **币种**，从默认的 ETH 切换到 **USDT**。
3. 核对合约 `0xdAC17F958D2ee523a2206206994597C13D831ec7`，点击 **查询**。结果包含余额、精度、区块号和数据来源。

想试测试网，可以切换到 **测试网**，搜索 `84532`，选中 **Base Sepolia**，再选 **USDC · 测试币**。切链会载入该链默认币种，清空旧合约和结果。测试币没有实际货币价值。

### 选择网络和币种

- **找网络**　默认展示 7 个常用主网或 6 个常用测试网。按名称、常用别名或完整 Chain ID 搜索。仅有一个结果时可按回车选中，按 Esc 清空搜索。
- **浏览全部**　选择非常用网络后保留展开状态。选择常用单链后自动收起。手动收起时仍显示已选网络。
- **查自定义代币**　将持有人地址填在「公开地址」，选择 **自定义 ERC-20**，再填写代币合约。查询会在同一区块读取 `balanceOf` 与 `decimals`。
- **比较多链**　同一分组内选择 2–4 个网络，依次查询同一地址的原生币余额。可以中途取消，各链结果分别显示。

## 地址簿与常用设置

- **地址簿**　输入公开地址，打开「地址簿」添加备注并收藏。输入备注后按 Enter 保存，按 Esc 收起地址簿。再次选择地址后可修改备注或取消收藏。选择地址只会填入输入框，不会自动查询。
- **最近查询**　默认关闭。开启后最多保留 10 个成功查询的地址，可以逐条删除或清空。关闭时会清空记录，收藏仍保留。
- **置顶网络**　选择一条网络后点击「置顶网络」，它会排在所属主网或测试网分组的前面。
- **默认币种**　选中预设代币后点击「设为默认」。每条链单独保存，也可恢复为原生币。自定义合约不会自动保存。

这些设置保存在当前客户端的本地存储中。共用同一浏览器配置和站点的人可能看到收藏与备注，请勿填写敏感信息。地址簿不会发送给模型，提交查询时只发送查询所需的参数。

## 功能速查

点击左上方当前查询类型切换功能。除「交易解析」外，其余入口都接收 `0x` 开头的公开地址。右上角默认「跟随 DSH」，也可固定为 English 或中文。切换语言会同步更新侧栏与对话卡片，保留当前查询。原始数据和模型回复不会被翻译。

| 想了解什么 | 选择 | 查询范围 |
| --- | --- | --- |
| 地址最近有哪些活动 | 地址概览 | 原生币余额、最近 5 笔普通交易及收发关系；可翻页（最多 20 页） |
| 持有多少 ETH、USDC 或指定代币 | 币种查询 | 原生币、当前链预设、支持网络上的自定义 ERC-20 |
| 同一地址在几条链上各有多少原生币 | 多链对比 | 同组 2–4 条链，分别显示，不合计 |
| 最近几个区块的余额变化 | 余额趋势 | 最近 64 个区块内每 16 个区块取样，共 5 个点 |
| 这个地址持有哪些代币 | ERC-20 持仓 | Blockscout 每页最多 50 项（可用 `cursor` 翻页），或当前链预设代币 |
| USDT 等代币最近如何进出 | [ERC-20](https://eips.ethereum.org/EIPS/eip-20) 转账 | 按数量查看，默认 10 条；侧栏可加载更多，工具可翻页 |
| 某件 NFT 从哪里来 | [ERC-721](https://eips.ethereum.org/EIPS/eip-721) 转账 | 按合约与 Token ID 区分，默认 10 条；可翻页 |
| 道具或票券一次转了多少份 | [ERC-1155](https://eips.ethereum.org/EIPS/eip-1155) 转账 | 同时显示编号和数量，默认 10 条；可翻页 |
| 一笔交易是否成功、消耗多少 Gas | 交易解析 | 输入交易哈希，查看状态、调用参数与执行费 |
| 合约名称、编译器及验证情况 | 合约信息 | 输入合约地址。已验证源码及 ABI 可在对话中分页读取 |

ETH 等原生币的普通转账可从「地址概览」查看。WETH 等包装代币的转账使用「ERC-20 转账」。转账历史不能单独证明当前持仓或 NFT 所有权。

## 查看转账记录

侧栏和新版会话卡片都支持下列操作。筛选和搜索只处理已加载的记录，不会额外消耗查询额度；侧栏可点击「加载更多」获取下一页，最多显示 1,000 条。后续页失败时会保留已加载的记录，可直接重试。

- **按方向筛选**　转入、转出、自转都以查询地址为参照。NFT 从零地址转入标为「铸造」，转往零地址标为「销毁」，仍分别计入转入、转出。
- **定位一条记录**　输入代币符号、合约、收发地址或交易哈希的片段。输入 `#1946` 可查找编号以 `1946` 开头的 NFT。时间按设备本地时区显示。
- **核对完整字段**　点击整行展开，查看或复制完整 Token ID、合约、收发地址和交易哈希。点击「在区块浏览器中查看交易」可核对链上记录。
- **减少推广干扰**　含网址或推广词的符号默认显示为「疑似推广」。勾选「隐藏疑似推广」只影响当前列表。此规则可能误判或漏判，请按网络和合约地址识别资产。

![以太坊 ERC-721 转账卡片，展示转入与销毁、NFT 编号、合约和本地时间](images/nft.png)

*ERC-721 记录节选。数据来自公开地址的历史快照，实际查询结果会随区块更新。*

## 对话示例

> 请用 EVMScan 查询 Ethereum 主网地址 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 的 USDC 余额，列出合约、精度和区块号。

> 用同一地址查询 BNB Smart Chain 最近的 ERC-721 转账，按转入和转出分组，标明合约和 Token ID。

> 用 EVMScan 解析 Ethereum 交易 0x63a4ea685b9da5d6b0c5561aa86b389b29d3144c0056c8920ad933d50fdaaad1，分别说明交易状态、请求金额和执行费。

### 工具参数

`evmscan_lookup` 每次查询一个网络。对比多链时分别调用。例如，以下参数查询 Base Sepolia 测试 USDC。

```json
{
  "kind": "balance",
  "chainid": "84532",
  "target": "0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045",
  "coin": "USDC"
}
```

| 参数 | 用法 |
| --- | --- |
| `kind` | 必填。余额 `balance`、自定义代币 `token`、概览 `address`、趋势 `trend`、持仓 `holdings`、三类转账 `transfers` / `erc721` / `erc1155`、交易 `tx`、合约 `contract` |
| `target` | 必填。`tx` 使用交易哈希，其他类型使用公开地址 |
| `chainid` | 字符串，默认 `"1"`，对应 Ethereum 主网 |
| `coin` | 仅用于 `balance`。省略或填 `native` 查原生币，也可填当前网络的预设符号，区分大小写 |
| `token` | 仅用于 `kind: "token"`，必填代币合约地址。`target` 填持有人地址，不同时传 `coin` |
| `section` | 默认 `summary`。`contract` 还支持 `source` 或 `abi` |
| `offset` | 合约文本从 0 开始，每页最多 4,000 个 UTF-16 码元。下一页使用 `data.page.nextOffset`，为 `null` 时结束 |
| `page` | 仅 `transfers`/`erc721`/`erc1155`/`address` 使用，默认 1，最大 20。不传时保持默认首页结果。 |
| `limit` | 仅 `transfers`/`erc721`/`erc1155`/`address` 使用，1–50，默认取 `transferLimit` 或 `addressTxLimit` |
| `cursor` | 仅 `holdings` 使用，回传上一页的 `data.holdings.nextCursor`；预设持仓回退不支持分页 |

### 工具结果

模型文本和侧栏 HTTP 成功响应包含 `schemaVersion: 2`、`network`、`chainid`、`kind`、`target`、`url`、`meta` 和 `data`。按返回的 `kind` 读取结果。按预设符号查询代币时返回 `token`。

- `meta.fetchedAt` 为首次取数完成的 UTC 时间。`cached` 标记结果复用，`sources` 列出实际提供数据的服务。`asOfBlock` 是余额、趋势末点或交易对应的十进制区块号，无法确定时为 `null`。账户代码和交易历史不保证取自同一区块。
- `data.nativeBalance`、`token`、`trend.samples`、`holdings.items` 和 `transfers.items` 保留字符串金额。持仓的 `scope` 为 `page` 或 `presets`。地址的 `recentTransactions.count` 为 `null` 表示未取得历史，0 表示空列表。
- 分页信息：`data.transfers.pagination` 与 `data.recentTransactions.pagination` 为 `{ page, limit, hasMore, nextPage }`（`nextPage` 为 `null` 表示结束）；Blockscout 持仓在 `data.holdings` 提供 `more` 与不透明 `nextCursor`（请求时原样回传为 `cursor`）。默认请求（不传分页参数）仍为 10 条转账、5 条普通交易、50 条持仓首页。
- `data.transaction.transferCall` 仅解释调用参数。执行结果见 `status` 和 `receipt`。合约元数据在 `data.contract`，源码或 ABI 分页在 `data.page`。对话卡片摘要不复制源码和 ABI，超过 48 KiB 时省略预览。
- 旧对话继续读取原来的 `fields`。直接调用 JavaScript 的结果在 1.9.x 保留已弃用的 `fields` 等兼容字段，后续版本可能移除。请勿依赖展示语言解析结果。

## 插件配置

使用默认值无需操作。在 DSH 当前配置的用户补丁 `cordis.patch.yml` 中按已有插件 ID 覆盖设置，重启宿主后生效。已有同 ID 的覆盖项时请合并。以下示例列出默认值。

```yaml
- id: evmscan
  config:
    requestTimeoutMs: 25000
    cacheTtlMs: 10000
    cacheMaxEntries: 32
    maxResponseBytes: 8000000
    transferLimit: 10
    addressTxLimit: 5
    trendBlocks: 64
    enablePublicNodeFallback: true
    enableBlockscoutFallback: true
```

查询超时为 1000–120000 毫秒，缓存有效期为 0–300000 毫秒，容量为 0–256 条。任一缓存参数设为 0 可关闭结果复用，同时发起的请求仍会合并。上游单次响应限制为 1024–8000000 字节。`transferLimit` 与 `addressTxLimit` 为各查询的默认单页条数（1–50）；调用可使用 `page`/`limit` 翻页，页码上限 20、单页上限 50，默认请求保持原条数。趋势跨度为 4–4096 的 4 的倍数，固定采样五点。未知配置项和越界值会阻止插件加载。

关闭 `enablePublicNodeFallback` 会停用全部公共 RPC，包括测试网 RPC、代码检测、趋势、代币余额和预设持仓。关闭 `enableBlockscoutFallback` 会跳过 Blockscout 的持仓与交易历史查询。有预设且允许 RPC 时，持仓只查预设代币。

**可选凭据**　由宿主集成通过 `ctx.credentials.modifyRecord` 保存作用域为 `evmscan`、名称为 `etherscan` 的记录，类型为 `api-key`，值来自安全输入的 `key` 字段。需要 Etherscan 的查询会读取 `evmscan/etherscan`，只向界面报告是否配置或凭据暂不可用。凭据服务异常时，仍可查询持仓、趋势及 ERC-20 余额。插件不提供写入密钥的表单。没有凭据管理入口时可使用环境变量。不要把密钥写入 YAML、地址簿或聊天记录。

## 常见问题

**为什么地址类型显示 EIP-7702 委托或「无字节码」？**

地址概览或合约摘要通过固定 RPC 调用 `eth_getCode`。仅当代码精确匹配 23 字节的 `0xef0100` 加目标地址时才标注 EIP-7702 委托。可点击委托目标另行核对。插件不把目标源码当作当前地址的源码。无字节码时返回 `no-code`，合约摘要直接显示「无字节码」，不会调用 Etherscan 合约源码接口；不能据此判断账户类型或地址归属。可选的 `data.account` 提供 `type` 和委托地址 `delegate`，`data.warnings` 标明错误码、服务和方法。可选的代码检测超时只产生警告，不阻止主数据缓存。

**Blockscout 或 Etherscan 不可用时怎么办？**

Etherscan 无法返回地址历史时，支持 Blockscout 的网络会尝试读取最近 5 笔普通交易（可用 `page` 翻页第 2–20 页时仅使用 Etherscan）。两者都失败时保留余额并显示「未知」。

BNB Smart Chain、Avalanche 和有预设的 14 个测试网直接查预设持仓。其余 5 个持仓主网在 Blockscout 返回 403、502、503 或连接重置时改查预设（只能第一页；预设回退不支持 `cursor`）。每批最多 3 种代币，使用同一区块。主网预设持仓使用内置精度，测试网预设持仓精度缓存 5 分钟，单独查币时读取链上精度。节点链 ID 验证结果按网络和端点复用 60 秒。结果标注成功数与预设总数，包括确实为零的余额。缺失的代币不计为零。全部失败时请用区块浏览器核对。

**某条链查询失败，需要全部重查吗？**

相同查询会共享进行中的请求，取消一个查询不影响其他调用。最多 32 条成功结果仅在进程内存中复用 10 秒，独立于地址簿设置。预设持仓回退结果不缓存。Etherscan 返回 Retry-After 时，等待不超过 5 秒的指示会由插件执行一次重试，更长的等待交由用户稍后再查。

网络超时或数据源暂时不可用时，点击失败结果旁的「重试」，只会重新请求该链。遇到小时额度限制时请等待额度恢复。查询失败、没有记录和余额为零分别显示。多链对比最多两条链并发，显示已完成链数，结果仍按选择顺序展示。

**本地会保存什么？**

「最近查询」只记录侧栏成功查询的公开地址，不保存交易哈希、余额、查询结果或时间。收藏需主动保存。收藏和历史可同时包含同一地址，取消收藏不会同步删除历史。点击地址框可查看已有记录。偏好按浏览器配置和站点保存，清除站点数据后无法恢复。禁用本地存储时，更改仅在当前面板有效。

**为什么只看到原生币，或没有想查的代币？**

先核对主网或测试网以及 Chain ID。7 个主网支持自定义 ERC-20，提供 30 个预设。全部 25 个测试网支持自定义 ERC-20，其中 14 个提供 19 个预设。支持自定义合约的网络可手动填入合约。各链可选币种见[网络目录](#网络目录)。

**为什么查不到某笔转账？**

先清空筛选并核对网络、转账标准和地址。列表默认取最近 10 条，侧栏可点击「加载更多」翻页（最多 20 页）；工具可传 `page`/`limit`。较早的记录可用交易哈希进入「交易解析」，或到对应区块浏览器核对。服务报错时请勿将缺失数据当作零余额。

**提示「Etherscan 本小时查询额度已用完」怎么办？**

等待额度恢复，或点击「打开区块浏览器」查看当前地址或交易。识别到小时限额后插件会停止立即重试。需要使用自己的额度时，可按下节配置密钥。

**安装时报 EPERM，或看不到侧栏入口？**

确认 DSH 对安装包目录有读取权限，必要时将文件移到可读的固定目录后重新添加。到「插件 → 已安装」确认 **DSH EVMScan** 已启用。请使用安装包而非源码 ZIP。

**执行费为什么和浏览器显示的总费用不同？**

插件按 Gas 用量乘以有效 Gas 价格计算，缺少有效价格时回退到交易的 Gas 价格。该值不含额外的 L1 数据费或 blob 费。解码出的 `transfer` 参数只能说明调用意图，实际到账还需核对执行状态及转账记录。

## 数据来源与隐私

| 服务 | 用途与限制 |
| --- | --- |
| [Etherscan MCP](https://docs.etherscan.io/ai/mcp) | 地址、原生币余额、交易、合约及转账。目录中的网络可选，具体接口受服务覆盖与配额限制 |
| [PublicNode](https://www.publicnode.com/) | 7 个主网的账户字节码、预设持仓、ERC-20 余额和原生币趋势。Etherscan 原生币余额查询失败时，这些网络会将同一地址发送到备用节点 |
| [测试网公共 RPC](https://chainid.network/chains.json) | 25 个测试网的余额回退、字节码、测试代币和自定义 ERC-20，14 个测试网可查预设持仓 |
| [Blockscout](https://docs.blockscout.com/) | Ethereum、Optimism、Polygon、Base、Arbitrum One 的持仓分页及普通交易回退。节点可能限流、拒绝请求或超时 |

查询会把公开地址、交易哈希、合约及必要参数发送给对应服务。对话查询结果可能进入 DSH 历史和模型上下文。单次工具调用超时 25 秒，单个响应上限 8 MB。地址和合约文本来自外部服务，插件不推断地址归属，也不会自动追踪代理实现。

### 可选的 Etherscan 密钥

展开查询框下方的「查询说明」，默认显示 **Etherscan Keyless**。如需自己的额度，通过 DSH 宿主启动环境提供 `EVMSCAN_ETHERSCAN_KEY` 并重启。桌面应用未必继承终端变量，请在「查询说明」中确认显示 **Etherscan API**。移除凭据记录和环境变量后重启可恢复免密钥模式。

插件只向 Etherscan 鉴权端点发送该密钥。不要把密钥粘贴进对话、源码、命令行参数或仓库。共享宿主的授权用户可能使用同一额度，其他同进程插件也可能读取环境变量。

## 网络目录

下表对应 v1.9.0 内置配置。点击网络名称可打开区块浏览器。「预设」列只列出可直接选择的代币，横线表示没有预设。**所有测试网**和**有预设的主网**支持自定义 ERC-20，余额趋势仅支持有预设的主网。

### 主网

| Chain ID | 网络与浏览器 | 原生币 | 预设 |
| --- | --- | --- | --- |
| 1 | [Ethereum](https://etherscan.io/) | ETH | USDT、USDC、DAI、WETH、WBTC |
| 10 | [Optimism](https://optimistic.etherscan.io/) | ETH | USDT、USDT0、USDC、DAI、WETH、WBTC |
| 50 | [XDC](https://xdcscan.com/) | XDC | — |
| 56 | [BNB Smart Chain](https://bscscan.com/) | BNB | USDT、USDC、WBNB |
| 100 | [Gnosis](https://gnosisscan.io/) | xDAI | — |
| 130 | [Unichain](https://uniscan.xyz/) | ETH | — |
| 137 | [Polygon](https://polygonscan.com/) | POL | USDT0、USDC、DAI、WETH、WBTC |
| 143 | [Monad](https://monadscan.com/) | MON | — |
| 146 | [Sonic](https://sonicscan.org/) | S | — |
| 199 | [BitTorrent Chain](https://bttcscan.com/) | BTT | — |
| 252 | [Fraxtal](https://fraxscan.com/) | FRAX | — |
| 480 | [World](https://worldscan.org/) | ETH | — |
| 988 | [Stable](https://stablescan.xyz/) | USDT0 | — |
| 999 | [HyperEVM](https://hyperevmscan.io/) | HYPE | — |
| 1329 | [Sei](https://seiscan.io/) | SEI | — |
| 2741 | [Abstract](https://abscan.org/) | ETH | — |
| 4326 | [MegaETH](https://mega.etherscan.io/) | ETH | — |
| 4352 | [Memecore](https://memecorescan.io/) | M | — |
| 4663 | [Robinhood Chain](https://robin.etherscan.io/) | ETH | — |
| 5000 | [Mantle](https://mantlescan.xyz/) | MNT | — |
| 5042 | [Arc](https://arc.etherscan.io/) | USDC | — |
| 8453 | [Base](https://basescan.org/) | ETH | USDT、USDC、DAI、WETH |
| 9745 | [Plasma](https://plasmascan.to/) | XPL | — |
| 42161 | [Arbitrum One](https://arbiscan.io/) | ETH | USDT0、USDC、DAI、WETH、WBTC |
| 42220 | [Celo](https://celoscan.io/) | CELO | — |
| 43114 | [Avalanche C-Chain](https://snowscan.xyz/) | AVAX | USDT、USDC |
| 59144 | [Linea](https://lineascan.build/) | ETH | — |
| 80094 | [Berachain](https://berascan.com/) | BERA | — |
| 167000 | [Taiko](https://taikoscan.io/) | ETH | — |
| 747474 | [Katana](https://katanascan.com/) | ETH | — |

### 测试网

| Chain ID | 网络与浏览器 | 原生币 | 预设 |
| --- | --- | --- | --- |
| 51 | [XDC Apothem Testnet](https://testnet.xdcscan.com/) | TXDC | — |
| 97 | [BNB Smart Chain Testnet](https://testnet.bscscan.com/) | tBNB | WBNB |
| 1029 | [BitTorrent Chain Testnet](https://testnet.bttcscan.com/) | BTT | — |
| 1301 | [Unichain Sepolia Testnet](https://sepolia.uniscan.xyz/) | ETH | USDC、WETH |
| 1328 | [Sei Testnet](https://testnet.seiscan.io/) | SEI | USDC |
| 2201 | [Stable Testnet](https://testnet.stablescan.xyz/) | USDT0 | — |
| 2523 | [Fraxtal Hoodi Testnet](https://hoodi.fraxscan.com/) | FRAX | — |
| 4801 | [World Sepolia Testnet](https://sepolia.worldscan.org/) | ETH | USDC、WETH |
| 5003 | [Mantle Sepolia Testnet](https://sepolia.mantlescan.xyz/) | MNT | — |
| 6343 | [MegaETH Testnet](https://testnet-mega.etherscan.io/) | ETH | — |
| 9746 | [Plasma Testnet](https://testnet.plasmascan.to/) | XPL | USDC |
| 10143 | [Monad Testnet](https://testnet.monadscan.com/) | MON | USDC |
| 14601 | [Sonic Testnet](https://testnet.sonicscan.org/) | S | USDC |
| 43522 | [Memecore Insectarium Testnet](https://testnet.memecorescan.io/) | M | — |
| 59141 | [Linea Sepolia Testnet](https://sepolia.lineascan.build/) | ETH | USDC |
| 80002 | [Polygon Amoy Testnet](https://amoy.polygonscan.com/) | POL | USDC |
| 80069 | [Berachain Bepolia Testnet](https://testnet.berascan.com/) | BERA | — |
| 84532 | [Base Sepolia Testnet](https://sepolia.basescan.org/) | ETH | USDC、WETH |
| 167013 | [Taiko Hoodi Testnet](https://hoodi.taikoscan.io/) | ETH | — |
| 421614 | [Arbitrum Sepolia Testnet](https://sepolia.arbiscan.io/) | ETH | USDC |
| 560048 | [Hoodi Testnet](https://hoodi.etherscan.io/) | ETH | — |
| 737373 | [Katana Bokuto Testnet](https://bokuto.katanascan.com/) | ETH | — |
| 11142220 | [Celo Sepolia Testnet](https://sepolia.celoscan.io/) | CELO | USDC |
| 11155111 | [Sepolia Testnet](https://sepolia.etherscan.io/) | ETH | USDC、WETH |
| 11155420 | [OP Sepolia Testnet](https://sepolia-optimism.etherscan.io/) | ETH | USDC、WETH |

### 目录与合约来源

- 网络来自 [Etherscan V2 清单](https://api.etherscan.io/v2/chainlist) 的 2026-12-16 快照。原生币参考 [ethereum-lists](https://chainid.network/chains.json) 和 [HyperEVM 文档](https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/hyperevm)。当前版本统一按 18 位精度显示原生币。
- 主网合约参考 [Uniswap](https://tokens.uniswap.org/)、[Circle](https://developers.circle.com/stablecoins/usdc-contract-addresses) 和 [Tether](https://tether.to/en/supported-protocols/)，于 2026-12-16 核对链上符号。Polygon 和 Arbitrum 使用 USDT0，Optimism 区分 USDT 与 USDT0。BNB Smart Chain 的稳定币预设为 Binance-Peg 版本。
- 测试网预设于 2026-12-17 核对 `symbol`、`decimals` 与 `balanceOf`。USDC 采用 [Circle 测试合约清单](https://developers.circle.com/stablecoins/usdc-contract-addresses)。另有 [Sepolia WETH](https://sepolia.etherscan.io/address/0xfff9976782d46cc05630d1f6ebab18b2324d6b14)、[BNB Smart Chain 测试网 WBNB](https://testnet.bscscan.com/address/0xae13d989dac2f0debff460ac112a837c89baa7cd) 和 Base、OP、Unichain、World 的 Sepolia WETH 预部署合约。

## 从源码构建

在含有 `package.json` 的项目根目录使用 Node.js 24 或 26、npm 和 tar。插件没有运行时 npm 依赖。

```sh
npm test
npm run package
```

构建后从 `dist/` 取出 `.tgz` 和 `SHA256SUMS`。源码中的 `CONTRIBUTING.md` 包含隔离试用与提交前检查步骤，`CHANGELOG.md` 记录版本变化。
