# DSH EVMScan

**English** · [简体中文](README_ZH.md)

[![Test and package](https://github.com/iSanae233/DSH-EVMScan/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/iSanae233/DSH-EVMScan/actions/workflows/ci.yml) · [MIT license](LICENSE)

EVMScan is a read-only blockchain explorer for [DeepSeek Harness (DSH)](https://github.com/deepseek-ai/deepseek-harness). Check a balance in the sidebar or ask a question in chat about a transaction, token, or NFT. You can start without a wallet or an Etherscan API key.

![EVMScan sidebar with Ethereum selected and the coin picker open on USDC](docs/images/workbench-en.png)

*The screenshots show the plugin rendered in English with public sample data, outside the DSH window.*

EVMScan follows the DSH interface language by default. Open the language menu and choose **English**, **中文**, or **Follow DSH**. The sidebar and chat cards share this local preference. Other DSH languages fall back to English.

## Install

DSH version range: `>=0.3.0-rc.3 <0.4.0 || >=0.4.0-rc.2 <0.5.0`. The compatibility tests install the package and check tool registration on 0.3.0-rc.3 and 0.4.0-rc.2.

Install the latest stable release with the DSH CLI.

```sh
dsh plugin add https://github.com/iSanae233/DSH-EVMScan/releases/latest/download/dsh-evmscan.tgz
```

DSH does not update installed tarballs automatically. To upgrade, use the versioned `.tgz` from the [latest release](https://github.com/iSanae233/DSH-EVMScan/releases/latest) to avoid cached copies.

## Try it

**In the sidebar**, choose **Coin balance → Mainnet → Ethereum**. Paste this public address, open **Coin**, select **USDC**, and click **Explore**.

```text
0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045
```

The result includes the balance, token contract, and block number. To try a test token, switch to **Testnet**, search for `84532` (Base Sepolia), and select USDC again. Switching networks loads the saved default or the native coin.

**In chat**, try these prompts in the same conversation. The model can call `evmscan_lookup` to retrieve the data.

> Use EVMScan to check the USDC balance of 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 on Ethereum. Include the contract address and block number.

> Show the latest ERC-721 transfers for that address on Ethereum. Which NFTs came in and which went out? Include each contract and token ID.

## Addresses and preferences

- **Addresses** — Enter a public address, open **Addresses**, add an optional label and save it. Choose a saved address to fill the form without running a query.
- **Recent addresses** — Off by default. Opt in to remember the last 10 successfully queried addresses. Remove individual entries, clear the list or turn history off to erase it. Favorites stay saved.
- **Pin network** — Select a single network and pin it to the front of its mainnet or testnet group.
- **Set default** — Pick a preset token to remember it for that network. Choose **Reset to native** to undo. Custom contracts are never saved as defaults.

Preferences stay in local storage. Anyone sharing the same browser profile and site may see saved addresses and labels. Keep labels free of sensitive information. The plugin does not send the address book to the model.

## What you can look up

Search **30 mainnets and 25 testnets** by name or chain ID. Available queries depend on the network and provider.

| Question | What to use |
| --- | --- |
| How much does an address hold? | Check the native coin, pick a token such as USDT or USDC, or enter a custom ERC-20 contract on supported networks. |
| How do balances compare? | Compare native balances across 2–4 networks, or view a balance trend over the last 64 blocks on supported chains. |
| What changed recently? | View recent transactions, ERC-20 holdings, or transfers per token standard. Defaults stay small (5 address transactions, 10 transfers) and the sidebar can load more pages. |
| Did a transaction succeed? | Paste its transaction hash to inspect status, decoded inputs when available, and the execution fee. |
| What does a contract do? | Check verification and compiler details. Ask in chat for verified source code or the ABI. |

### Reading transfers

**ERC-20** shows a token amount. **ERC-721** identifies an individual NFT by contract and token ID. **ERC-1155** also shows how many units of that ID moved.

![ERC-721 transfer cards showing incoming NFTs, a burn, token IDs, and contracts](docs/images/nft-en.png)

Filter by direction or search for a token ID such as `#1946`. Expand a row to copy full addresses or open the transaction in the block explorer. Filters apply only to the loaded records. Transfer history alone cannot establish current ownership.

## Data and privacy

Chat and the sidebar share the same holdings list, balance chart and recent activity. **Fetched** shows the original lookup time in your time zone. **Cached** means a previous result was reused. A block number appears when known. Activity and account code can come from different snapshots.

Expand **Query details** below the search form to see where queries go and which Etherscan mode is active. **Etherscan Keyless** uses the default service. **Etherscan API** means DSH has loaded your key.

- **Use public addresses and transaction hashes only.** Never enter a private key or recovery phrase. EVMScan cannot sign or broadcast transactions.
- **Address** and **Contract** summaries check public RPC bytecode where available. An [EIP-7702](https://eips.ethereum.org/EIPS/eip-7702) badge links to the delegate. It does not establish ownership, safety or verified source. Empty code is shown as “No bytecode”.
- Pages are fetched separately. New activity can shift page boundaries. Transfers without a log index may overlap because one transaction can emit identical events. Expand Details to inspect the original pages.
- **Holdings** supports Blockscout pagination on Ethereum, Optimism, Polygon, Base and Arbitrum One. If the first page is blocked, it checks preset tokens via RPC. The sidebar displays up to 1,000 records per query. BNB Smart Chain, Avalanche and 14 testnets check presets directly. Missing balances are unknown. Zero balances are included.
- The sidebar and chat tool share identical in-flight requests and by default reuse successful results in process memory for up to 10 seconds (32 entries). Errors and partial holdings are not cached; an optional account-code timeout alone does not block caching the primary data.
- Queries send identifiers to Etherscan, Blockscout, or public RPC providers. If Etherscan fails, 7 mainnets and 25 testnets can retry native balances via RPC. The five Blockscout networks can also retry recent transactions through Blockscout. Chat queries and results may remain in DSH history and model context.
- If you hit a rate limit, wait or open the block explorer. A failed lookup does not mean a zero balance. DSH can supply an `api-key` record named `evmscan/etherscan`. If no record is available, set `EVMSCAN_ETHERSCAN_KEY` in the DSH host environment and restart DSH. Keep the key out of chat.

[Detailed guide and network list (Chinese)](docs/guide.zh.md) · [Contributing](https://github.com/iSanae233/DSH-EVMScan/blob/main/CONTRIBUTING.md) · [Changelog](https://github.com/iSanae233/DSH-EVMScan/blob/main/CHANGELOG.md)

## Configuration and integrations

The default setup needs no key. To change limits, add an override for `id: evmscan` in your DSH profile patch. See the [configuration example](docs/guide.zh.md#插件配置). Never put a secret in the patch.

Tool text and sidebar responses use `schemaVersion: 2`. Read `data` for results and warnings, `meta` for provenance, `data.page.nextOffset` for contract text, `data.transfers.pagination` / `data.recentTransactions.pagination` for `page`/`limit` paging (max 20 pages), and `data.holdings.nextCursor` for Blockscout holdings. Old chat cards remain readable. The direct JavaScript result retains deprecated display fields during 1.9.x.

## License and credits

EVMScan is distributed under the [MIT license](LICENSE). Network and token icons come from [Web3Icons](https://github.com/0xa3k5/web3icons) (`@web3icons/core` 4.0.62) and the ethereum-lists manifests for [BitTorrent Chain](https://github.com/ethereum-lists/chains/blob/master/_data/icons/bttc.json) and [MemeCore](https://github.com/ethereum-lists/chains/blob/master/_data/icons/memecore.json). Third-party marks belong to their respective owners.

<details>
<summary>Web3Icons license</summary>

```text
MIT License

Copyright (c) 2024 0xa3k5

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

</details>
