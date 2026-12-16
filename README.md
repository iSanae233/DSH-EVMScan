# DSH EVMScan

**English** · [简体中文](README_ZH.md)

[![Test and package](https://github.com/iSanae233/DSH-EVMScan/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/iSanae233/DSH-EVMScan/actions/workflows/ci.yml) · [MIT license](LICENSE)

EVMScan is a read-only blockchain explorer for [DeepSeek Harness (DSH)](https://github.com/deepseek-ai/deepseek-harness). Check a balance in the sidebar or ask a question in chat about a transaction, token, or NFT. You can start without a wallet or an Etherscan API key.

![EVMScan sidebar with Ethereum selected and the coin picker open on USDC](docs/images/workbench-en.png)

*The screenshots show the plugin rendered in English with public sample data, outside the DSH window.*

EVMScan follows the DSH interface language by default. Open the language menu and choose **English**, **中文**, or **Follow DSH**. The sidebar and chat cards share this local preference. Other DSH languages fall back to English.

## Install

Tested with DSH Desktop 0.3.0-rc.3 on macOS. The plugin declares support for DSH versions `>=0.3.0-rc.3 <0.4.0`.

### Install the latest release

With the DSH CLI, run this command to install directly from GitHub.

```sh
dsh plugin add https://github.com/iSanae233/DSH-EVMScan/releases/latest/download/dsh-evmscan.tgz
```

The Latest link selects the current stable release for a fresh install. DSH does not automatically update installed tarballs. To upgrade, use the new versioned `.tgz` from [Releases](https://github.com/iSanae233/DSH-EVMScan/releases/latest) to avoid reusing a cached package.

### DSH Desktop

1. [Download the latest installer](https://github.com/iSanae233/DSH-EVMScan/releases/latest/download/dsh-evmscan.tgz) · [SHA-256](https://github.com/iSanae233/DSH-EVMScan/releases/latest/download/dsh-evmscan.tgz.sha256)
2. Keep the `.tgz` intact in a folder DSH can read. You do not need npm to install a prebuilt package.
3. In DSH, open **Plugins → Installed → Add plugin**. Enter the absolute path to the `.tgz`, install it, and enable the plugin. In the sidebar, look for **DSH EVMScan** beside the magnifying glass with three bars.

<details>
<summary>Build from source instead</summary>

With Node.js 24 or 26, npm, and tar installed, run these commands in the repository root.

```sh
npm test
npm run package
```

The installer and `SHA256SUMS` are written to `dist/`. Use the `.tgz` in step 3.

</details>

## Try it

**In the sidebar**, choose **Coin balance → Mainnet → Ethereum**. Paste this public address, open **Coin**, select **USDC**, and click **Explore**.

```text
0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045
```

The result includes the balance, token contract, and block number. To try a test token, switch to **Testnet**, search for `84532` (Base Sepolia), and select USDC again. Changing networks resets the coin selection.

**In chat**, try these prompts in the same conversation. The model can call `evmscan_lookup` to retrieve the data.

> Use EVMScan to check the USDC balance of 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045 on Ethereum. Include the contract address and block number.

> Show the latest ERC-721 transfers for that address on Ethereum. Which NFTs came in and which went out? Include each contract and token ID.

## What you can look up

Search **30 mainnets and 25 testnets** by name or chain ID. Available queries depend on the network and provider.

| Question | What to use |
| --- | --- |
| How much does an address hold? | Check the native coin, pick a token such as USDT or USDC, or enter a custom ERC-20 contract on supported networks. |
| How do balances compare? | Compare native balances across 2–4 networks, or view a balance trend over the last 64 blocks on supported chains. |
| What changed recently? | View recent transactions, the first page of ERC-20 holdings, or up to 10 transfers per token standard. |
| Did a transaction succeed? | Paste its transaction hash to inspect status, decoded inputs when available, and the execution fee. |
| What does a contract do? | Check verification and compiler details. Ask in chat for verified source code or the ABI. |

### Reading transfers

**ERC-20** shows a token amount. **ERC-721** identifies an individual NFT by contract and token ID. **ERC-1155** also shows how many units of that ID moved.

![ERC-721 transfer cards showing incoming NFTs, a burn, token IDs, and contracts](docs/images/nft-en.png)

Filter by direction or search for a token ID such as `#1946`. Expand a row to copy full addresses or open the transaction in the block explorer. Filters apply only to the loaded records. Transfer history alone cannot establish current ownership.

## Data and privacy

Expand **Query details** below the search form to see where queries go and which Etherscan mode is active. **Etherscan Keyless** uses the default service. **Etherscan API** means DSH has loaded your key.

- **Use public addresses and transaction hashes only.** Never enter a private key or recovery phrase. EVMScan cannot sign or broadcast transactions.
- Queries send identifiers to Etherscan, Blockscout, or public RPC providers. If an Etherscan balance lookup fails, supported networks may retry through PublicNode. Chat queries and results may remain in DSH history and model context.
- If you hit a rate limit, wait or open the block explorer. A failed lookup does not mean a zero balance. To use your own quota, set `EVMSCAN_ETHERSCAN_KEY` in the DSH host environment and restart DSH. Keep the key out of chat.

[Detailed guide and network list (Chinese)](docs/guide.zh.md) · [Contributing](https://github.com/iSanae233/DSH-EVMScan/blob/main/CONTRIBUTING.md) · [Changelog](https://github.com/iSanae233/DSH-EVMScan/blob/main/CHANGELOG.md)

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
