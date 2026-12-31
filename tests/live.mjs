import assert from 'node:assert/strict'
import test from 'node:test'
import { lookup, coins } from '../index.js'

// README example only. Check providers independently so fallback cannot hide an outage.
delete process.env.EVMSCAN_ETHERSCAN_KEY
const target = '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045'

test('Etherscan Keyless · Ethereum', async () => {
  const result = await lookup({ kind: 'balance', target })
  assert.equal(result.source, 'Etherscan')
  assert.match(result.fields.原生余额, / ETH$/)
})

test('PublicNode · Ethereum USDC', async () => {
  const result = await lookup({ kind: 'balance', coin: 'USDC', target })
  assert.equal(result.source, 'PublicNode')
  assert.equal(result.fields.精度, '6')
})

for (const chainid of ['1', '10', '137', '8453', '42161']) {
  test('Blockscout · ' + chainid, async (t) => {
    const result = await lookup({ kind: 'holdings', chainid, target })
    assert.ok(Array.isArray(result.details))
    if (result.source === 'PublicNode')
      t.diagnostic('Fallback coverage: ' + result.fields['仅预设代币（成功/总数）'])
    assert.equal(result.source, 'Blockscout')
  })
}

for (const chainid of ['56', '43114']) {
  test('PublicNode · preset holdings on ' + chainid, async () => {
    const result = await lookup({ kind: 'holdings', chainid, target })
    assert.equal(result.source, 'PublicNode')
    assert.equal(result.details.length, Object.keys(coins[chainid]).length)
    assert.ok(result.details.every((t) => t.amount !== null))
  })
}
