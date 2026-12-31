import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { Config, lookup, apply, networks, coins, handleRequest } from './index.js'

const address = '0x' + 'a'.repeat(40)
const target = '0x' + 'b'.repeat(64)
const tx = { hash: target, blockNumber: '0x10', from: address, to: null, value: '0x1', input: '0x' }

function mock(t, ...results) {
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(url, 'https://mcp-keyless.etherscan.io/mcp')
    assert.equal(init.redirect, 'error')
    const result = results.shift()
    if (result instanceof Error) throw result
    const envelope = { id: 1, result: { structuredContent: { data: { ok: true, result } } } }
    return new Response('event: message\r\ndata: ' + JSON.stringify(envelope) + '\r\n\r\n')
  })
}

test('reject invalid input before network access', async (t) => {
  mock(t)
  for (const args of [
    { target: 'bad' },
    { chainid: '99999999' },
    { offset: -1 },
    { section: 'abi' },
    { kind: 'tx' },
  ])
    await assert.rejects(lookup({ kind: 'address', target: address, ...args }))
  assert.equal(fetch.mock.callCount(), 0)
})
test('retain wei precision and distinguish missing history from zero', async (t) => {
  mock(t, '1000000000000000001', Error('offline'))
  const v = await lookup({ kind: 'address', target: address })
  assert.equal(v.fields.原生余额, '1.000000000000000001 ETH')
  assert.equal(v.fields.最近普通交易, '未知')
  assert.ok(v.fields.部分数据缺失)
})
test('failed transaction still incurs gas', async (t) => {
  mock(t, tx, {
    transactionHash: target,
    status: '0x0',
    gasUsed: '0x5208',
    effectiveGasPrice: '0x3b9aca00',
    logs: [],
  })
  const v = await lookup({ kind: 'tx', target })
  assert.equal(v.fields.状态, '失败')
  assert.equal(v.fields['执行费（不含额外费用）'], '0.000021 ETH')
})
test('pending transaction skips receipt', async (t) => {
  mock(t, { ...tx, blockNumber: null })
  assert.equal((await lookup({ kind: 'tx', target })).fields.状态, '待确认')
  assert.equal(fetch.mock.callCount(), 1)
})
test('contract pagination and replay metadata', async (t) => {
  mock(t, [{ SourceCode: 'x'.repeat(4001) }])
  let tool
  apply({
    tools: {
      register(def) {
        tool = def
      },
    },
  })
  const args = { kind: 'contract', target: address, section: 'source', offset: 4000 }
  const v = await tool.execute(args)
  assert.deepEqual(v.details, { section: 'source', offset: 4000, text: 'x', nextOffset: null })
  assert.equal(tool.output.presentationMeta(args, v).details, undefined)
  const json = JSON.parse(tool.output.render(args, v)[0].text)
  assert.equal(json.schemaVersion, 2)
  assert.deepEqual(json.data.page, v.details)
  assert.equal(json.fields, undefined)
  assert.equal(tool.output.presentationMeta(args, v).data.page, undefined)
})
test('client registers exact tool key and refuses foreign links', () => {
  let Card
  const window = {
    __ModuleLoader__: {
      load({ factory }) {
        factory(() => ({ createElement: (type) => type, useSyncExternalStore: (_, read) => read() })).apply({
          slots: {
            inject: (key, fn) => fn(),
            register: (slot, component) => {
              if (slot.name !== 'tool.call.toolview') return
              assert.equal(slot.key, 'evmscan_lookup')
              Card = component
            },
          },
        })
      },
    },
  }
  runInNewContext(readFileSync(new URL('client.js', import.meta.url), 'utf8'), { window })
  const meta = {
    network: 'Ethereum',
    chainid: '1',
    kind: 'address',
    target: address,
    fields: {},
    url: 'https://etherscan.io/address/' + address,
  }
  const render = () => Card({ phase: 'result', block: { meta, content: [] } })
  assert.equal(render(), 'section')
  meta.url = 'https://example.com/address/' + address
  assert.equal(render(), 'pre')
})
test('transfer arguments do not imply settlement', async (t) => {
  const input = '0xa9059cbb' + '0'.repeat(24) + address.slice(2) + 'f'.repeat(64)
  mock(t, { ...tx, to: address, input }, Error('offline'))
  const { fields } = await lookup({ kind: 'tx', target })
  assert.equal(fields.目标地址参数, address)
  assert.equal(fields['数量参数（原始单位）'], String(2n ** 256n - 1n))
  assert.equal(fields.状态, '暂无回执')
})

test('all configured chains route RPC, native units, links and client cards consistently', async (t) => {
  let Card, tool
  apply({
    tools: {
      register: (def) => {
        tool = def
      },
    },
  })
  const window = {
    __ModuleLoader__: {
      load({ factory }) {
        factory(() => ({ createElement: (type) => type, useSyncExternalStore: (_, read) => read() })).apply({
          slots: {
            inject: (_, fn) => fn(),
            register: (slot, component) => {
              if (slot.name !== 'tool.call.toolview') return
              assert.equal(slot.key, tool.name)
              Card = component
            },
          },
        })
      },
    },
  }
  runInNewContext(readFileSync(new URL('client.js', import.meta.url), 'utf8'), { window })
  const ids = tool.parameters.properties.chainid.enum
  assert.equal(ids.length, 55)
  mock(t, ...ids.map(() => '1000000000000000000'))
  for (const [i, chainid] of ids.entries()) {
    const args = { kind: 'balance', target: address, chainid }
    const v = await tool.execute(args)
    const [name, host, symbol] = networks[chainid]
    assert.equal(JSON.parse(fetch.mock.calls[i].arguments[1].body).params.arguments.chainid, chainid)
    assert.equal(v.fields.原生余额, '1 ' + symbol)
    assert.equal(v.url, 'https://' + host + '/address/' + address)
    assert.equal(v.network, name)
    const meta = tool.output.presentationMeta(args, v)
    const card = () => Card({ phase: 'result', block: { meta, content: [] } })
    assert.equal(card(), 'section')
    meta.chainid = chainid === '1' ? '56' : '1'
    assert.equal(card(), 'pre')
  }
})
test('non-ETH fees, amounts and mismatched networks', async (t) => {
  const transaction = { ...tx, chainId: '0x38' }
  const receipt = {
    transactionHash: target,
    status: '0x1',
    gasUsed: '0x5208',
    effectiveGasPrice: '0x3b9aca00',
    logs: [],
  }
  mock(t, transaction, receipt, transaction, receipt)
  const { fields } = await lookup({ kind: 'tx', target, chainid: '56' })
  assert.equal(fields.请求金额, '0.000000000000000001 BNB')
  assert.equal(fields['执行费（不含额外费用）'], '0.000021 BNB')
  await assert.rejects(lookup({ kind: 'tx', target, chainid: '137' }), /网络不匹配/)
})
test('ERC-20 decimal placement, unknown precision, zeros and large values', async (t) => {
  const row = {
    from: address,
    to: address,
    contractAddress: address,
    hash: target,
    value: '9007199254740993123456',
    tokenSymbol: 'X',
    timeStamp: '1',
  }
  mock(
    t,
    ['6', '0', '', '256'].map((tokenDecimal) => ({ ...row, tokenDecimal })),
    [],
  )
  const args = { kind: 'transfers', target: address, chainid: '137' }
  const { details } = await lookup(args)
  assert.deepEqual(
    details.map((x) => x.amount),
    ['9007199254740993.123456', row.value, null, null],
  )
  assert.equal(details[2].raw, row.value)
  assert.deepEqual((await lookup(args)).details, [])
  assert.equal(JSON.parse(fetch.mock.calls[0].arguments[1].body).params.arguments.standard, 'erc20')
})

function mockRpc(t, results) {
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(url, 'https://ethereum-rpc.publicnode.com')
    assert.equal(init.redirect, 'error')
    const { method, params } = JSON.parse(init.body)
    return Response.json({ id: 1, result: results(method, params) })
  })
}
test('token balance uses the same block for both read-only calls', async (t) => {
  mockRpc(t, (method, params) => {
    if (method === 'eth_chainId') return '0x1'
    if (method === 'eth_blockNumber') return '0x123'
    assert.equal(method, 'eth_call')
    assert.equal(params[1], '0x123')
    return '0x' + (params[0].data === '0x313ce567' ? '6' : 'f4241').padStart(64, '0')
  })
  const v = await lookup({ kind: 'token', target: address, token: address })
  assert.equal(v.fields.余额, '1.000001')
})
test('trend samples exact blocks and keeps wei precision', async (t) => {
  mockRpc(t, (method, params) =>
    method === 'eth_chainId' ? '0x1' : method === 'eth_blockNumber' ? '0x100' : params[1],
  )
  const v = await lookup({ kind: 'trend', target: address })
  assert.deepEqual(
    v.details.map((x) => x.wei),
    ['192', '208', '224', '240', '256'],
  )
})
test('RPC chain identity required for fallback', async (t) => {
  const { lookup } = await import('./index.js?wrong-chain')
  t.mock.method(globalThis, 'fetch', async (url) =>
    url.includes('etherscan') ? new Response('', { status: 403 }) : Response.json({ id: 1, result: '0x38' }),
  )
  await assert.rejects(lookup({ kind: 'balance', target: address }), /RPC 网络不匹配/)
})
test('fallback reports provider, cancellation stops requests', async (t) => {
  const { lookup } = await import('./index.js?cold')
  t.mock.method(globalThis, 'fetch', async (url, init) =>
    url.includes('etherscan')
      ? new Response('', { status: 403 })
      : Response.json({ id: 1, result: JSON.parse(init.body).method === 'eth_chainId' ? '0x1' : '0x0' }),
  )
  const args = { kind: 'balance', target: address }
  assert.equal((await lookup(args)).source, 'PublicNode')
  await assert.rejects(lookup(args, { signal: AbortSignal.abort() }), { name: 'AbortError' })
  assert.equal(fetch.mock.callCount(), 4)
})
test('NFT quantities and token ID are independent', async (t) => {
  const nft = {
    hash: target,
    contractAddress: address,
    from: address,
    to: address,
    timeStamp: '1',
    tokenID: '9007199254740993',
    tokenValue: '11',
  }
  mock(t, [nft], [nft])
  for (const kind of ['erc721', 'erc1155']) {
    const v = await lookup({ kind, target: address })
    assert.equal(v.details[0].tokenId, nft.tokenID)
    assert.ok(v.fields['1 · 自转'].includes('#' + nft.tokenID))
    assert.equal(v.details[0].amount, kind === 'erc721' ? '1' : '11')
  }
})
test('Blockscout first page and missing precision', async (t) => {
  t.mock.method(globalThis, 'fetch', async () =>
    Response.json({
      items: [{ token: { address_hash: address, decimals: null }, value: '89' }],
      next_page_params: {},
    }),
  )
  const v = await lookup({ kind: 'holdings', target: address })
  assert.equal(v.fields.还有更多, '是')
  assert.equal(v.details[0].amount, null)
  assert.equal(v.details[0].raw, '89')
})
test('panel and authenticated route install under the same plugin', async () => {
  let route
  apply({
    tools: { register() {} },
    inject: (keys, fn) =>
      fn({
        effect: (f) => f(),
        webServer: {
          register: (r) => {
            route = r
          },
        },
      }),
  })
  assert.equal(route.auth, 'required')
  assert.equal(route.path, '/api/evmscan/lookup')
  const req = {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-evmscan': '1' },
    async *[Symbol.asyncIterator]() {
      yield '{"kind":"networks"}'
    },
  }
  let body
  await route.handler(req, {
    once() {},
    setHeader() {},
    end: (b) => {
      body = JSON.parse(b)
    },
  })
  assert.equal(Object.keys(body.networks).length, 55)
  assert.equal(body.rpc.length, 7)
  assert.deepEqual(
    Object.keys(body.testTokenRpc),
    Object.keys(networks).filter((id) => networks[id][0].endsWith('Testnet')),
  )
  for (const url of Object.values(body.testTokenRpc)) assert.equal(new URL(url).protocol, 'https:')
  assert.equal(typeof body.keyed, 'boolean')
  const entries = []
  const window = {
    __ModuleLoader__: {
      load({ factory }) {
        factory(() => ({})).apply({
          slots: { inject: (_, f) => f(), register: (s) => entries.push(s.key || s.id) },
        })
      },
    },
  }
  runInNewContext(readFileSync(new URL('client.js', import.meta.url), 'utf8'), { window })
  assert.deepEqual(entries, ['evmscan', 'evmscan', 'evmscan_lookup'])
})

test('presets resolve on their own chain and require no pasted contract', async (t) => {
  const count = (testnet) =>
    Object.entries(coins)
      .filter(([id]) => networks[id][0].endsWith('Testnet') === testnet)
      .flatMap(([, c]) => Object.values(c)).length
  assert.equal(count(false), 30)
  assert.equal(count(true), 19)
  assert.equal(coins[137].USDT0.toLowerCase(), '0xc2132d05d31c914a87c6611c10748aeb04b58e8f')
  mockRpc(t, (method, params) => {
    if (method === 'eth_chainId') return '0x1'
    if (method === 'eth_blockNumber') return '0x100'
    assert.equal(params[0].to.toLowerCase(), '0xdac17f958d2ee523a2206206994597c13d831ec7')
    return '0x' + (params[0].data === '0x313ce567' ? '6' : '1').padStart(64, '0')
  })
  const args = { kind: 'balance', target: address, coin: 'USDT' }
  for (const override of [
    { chainid: '11155111' },
    { chainid: '137' },
    { token: address },
    { coin: 'unknown' },
  ])
    await assert.rejects(lookup({ ...args, ...override }))
  assert.equal(fetch.mock.callCount(), 0)
  const v = await lookup(args)
  assert.equal(v.fields.币种, 'USDT')
  assert.equal(v.fields.余额, '0.000001')
})

test('Sepolia presets and explicit ERC-20 addresses use the selected testnet only', async (t) => {
  let expected
  const rpc = t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://ethereum-sepolia-rpc.publicnode.com')
    assert.equal(options.redirect, 'error')
    const { method, params } = JSON.parse(options.body)
    if (method === 'eth_chainId') return Response.json({ id: 1, result: '0xaa36a7' })
    if (method === 'eth_blockNumber') return Response.json({ id: 1, result: '0x22' })
    assert.equal(method, 'eth_call')
    assert.equal(params[0].to, expected)
    assert.equal(params[1], '0x22')
    return Response.json({
      id: 1,
      result: '0x' + (params[0].data === '0x313ce567' ? '6' : '0').padStart(64, '0'),
    })
  })
  const args = { chainid: '11155111', target: address }
  await assert.rejects(lookup({ ...args, kind: 'trend' }))
  await assert.rejects(lookup({ ...args, kind: 'balance', coin: 'DAI' }))
  assert.equal(rpc.mock.callCount(), 0)
  expected = '0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238'
  const v = await lookup({ ...args, kind: 'balance', coin: 'USDC' })
  assert.equal(v.fields.余额, '0')
  assert.equal(v.fields.币种, 'USDC')
  assert.equal(v.source, 'ethereum-sepolia-rpc.publicnode.com')
  expected = address
  assert.equal((await lookup({ ...args, kind: 'token', token: address })).fields.币种, 'ERC-20')
  assert.equal(rpc.mock.callCount(), 7)
  assert.equal(
    rpc.mock.calls.filter((c) => JSON.parse(c.arguments[1].body).method === 'eth_chainId').length,
    1,
  )
})
function sidebar(fetch) {
  const slots = {},
    states = []
  let cursor = 0
  const react = {
    useSyncExternalStore: (_, snapshot) => snapshot(),
    createElement: (tag, props, ...children) => ({ tag, props, children }),
    useState(initial) {
      const key = cursor++
      if (!(key in states)) states[key] = typeof initial === 'function' ? initial() : initial
      return [
        states[key],
        (value) => {
          states[key] = typeof value === 'function' ? value(states[key]) : value
        },
      ]
    },
    useRef: () => ({ current: { focus() {} } }),
    useEffect: () => {},
  }
  const root = { lang: 'zh-CN' }
  const window = {
    localStorage: {
      setItem(key, value) {
        this[key] = value
      },
      removeItem(key) {
        delete this[key]
      },
      getItem(key) {
        return this[key]
      },
    },
    __ModuleLoader__: {
      load({ factory }) {
        factory(() => react).apply({
          locale: { getSnapshot: () => ({ active: root.lang }) },
          slots: {
            inject: (_, f) => f(),
            register: (entry, c) => {
              slots[entry.name] = c
            },
          },
        })
      },
    },
  }
  runInNewContext(readFileSync(new URL('client.js', import.meta.url), 'utf8'), {
    window,
    URL,
    AbortController,
    fetch,
    document: { documentElement: root, baseURI: 'https://localhost/' },
  })
  function render() {
    cursor = 0
    const items = []
    function visit(node) {
      if (node?.tag) {
        items.push(node)
        node.children.forEach(visit)
      }
    }
    visit(slots.main())
    return items
  }
  render()
  states[states.indexOf(null)] = {
    networks,
    coins,
    rpc: Object.keys(coins).filter((id) => !networks[id][0].endsWith('Testnet')),
    testTokenRpc: {
      11155111: 'https://ethereum-sepolia-rpc.publicnode.com',
      560048: 'https://ethereum-hoodi-rpc.publicnode.com',
    },
    scouts: ['1', '10'],
  }
  const buttons = () => render().filter((n) => n.tag === 'button')
  const button = (text) => buttons().find((n) => (n.props['aria-label'] ?? n.children[0]) === text)
  const press = (text) => button(text).props.onClick()
  const field = (label) => render().find((n) => n.props?.['aria-label'] === label)
  const change = (label, value) => field(label).props.onChange({ target: { value } })
  const chains = () => buttons().filter((n) => / · \d+$/.test(n.props['aria-label']))
  const loading = () => slots['tool.call.toolview']({ phase: 'loading' }).children[0]
  const submit = () =>
    render()
      .find((n) => n.tag === 'form')
      .props.onSubmit({ preventDefault() {} })
  return { submit, render, root, window, buttons, button, press, field, change, chains, loading, states }
}

test('sidebar filters networks and resets the token when switching chains', () => {
  const { render, root, window, button, press, field, change, chains, loading, states } = sidebar()
  assert.equal(field('界面语言 · 跟随 DSH').props['aria-expanded'], false)
  assert.equal(button('English'), undefined)
  root.lang = 'en-US'
  assert.ok(button('Coin balance'))
  assert.match(loading(), /Loading/)
  press('Language · Follow DSH')
  assert.equal(button('Follow DSH').props['aria-pressed'], true)
  press('中文')
  assert.equal(field('界面语言 · 中文').props['aria-expanded'], false)
  assert.equal(window.localStorage['dsh-evmscan.language'], 'zh')
  assert.match(loading(), /正在查询/)
  root.lang = 'zh-Hans'
  press('界面语言 · 中文')
  press('English')
  assert.ok(button('Coin balance'))
  press('Language · English')
  press('Follow DSH')
  assert.equal(window.localStorage['dsh-evmscan.language'], undefined)
  assert.ok(button('币种查询'))
  assert.equal(chains().length, 7)
  press('全部 (30)')
  assert.equal(chains().length, 30)
  assert.ok(
    chains().every((n) => n.children[0]?.tag === 'img' && n.children[0].props.src.startsWith('data:image/')),
  )
  const icons = new Set(chains().map((n) => n.children[0].props.src))
  assert.equal(icons.size, 30)
  press('Gnosis · 100')
  assert.equal(chains().length, 30)
  assert.equal(button('Gnosis · 100').props['aria-pressed'], true)
  assert.ok(render().some((n) => n.tag === 'strong' && n.children.includes('Gnosis')))
  press('收起')
  assert.equal(chains().length, 8)
  press('Ethereum · 1')
  press('选择币种 · ETH · 原生币')
  assert.equal(button('USDT').children[0].tag, 'img')
  press('USDT')
  assert.ok(render().some((n) => n.tag === 'code' && n.children[0] === coins[1].USDT))
  change('搜索网络', 'BSC')
  press('BNB Smart Chain · 56')
  assert.equal(button('选择币种 · BNB · 原生币').props['aria-expanded'], false)
  press('测试网')
  press('选择币种 · ETH · 测试网原生币')
  assert.equal(button('USDT'), undefined)
  press('USDC · 测试币')
  assert.ok(render().some((n) => n.tag === 'code' && n.children[0] === coins[11155111].USDC))
  press('选择币种 · USDC · 测试币')
  press('自定义 ERC-20')
  change('ERC-20 合约地址', address)
  assert.equal(field('ERC-20 合约地址').props.disabled, false)
  states[7] = true
  assert.equal(field('ERC-20 合约地址').props.disabled, true)
  states[7] = false
  press('全部 (25)')
  assert.equal(chains().length, 25)
  assert.ok(
    chains().every((n) => n.children[0]?.tag === 'img' && n.children[0].props.src.startsWith('data:image/')),
  )
  assert.ok(chains().every((n) => icons.has(n.children[0].props.src)))
  change('搜索网络', '560048')
  press('Hoodi · 560048')
  assert.equal(field('ERC-20 合约地址'), undefined)
  press('选择币种 · ETH · 测试网原生币')
  assert.equal(button('USDC · 测试币'), undefined)
  press('自定义 ERC-20')
  assert.equal(field('ERC-20 合约地址').props.value, '')
  assert.equal(chains().length, 25)
  change('搜索网络', '1')
  assert.equal(button('Ethereum · 1'), undefined)
  change('搜索网络', '11155111')
  press('Sepolia · 11155111')
  assert.equal(field('搜索网络').props.value, '')
  assert.equal(chains().length, 6)
  press('币种查询')
  assert.ok(button('ERC-20 转账'))
  assert.ok(button('ERC-721 转账'))
  press('ERC-1155 转账')
  assert.equal(button('ERC-1155 转账').props['aria-expanded'], false)
  assert.ok(render().some((n) => n.tag === 'small' && n.children[0].includes('批量')))
})

test('transfer cards preserve IDs and filter promotions without dropping the underlying records', async (t) => {
  let Card,
    tool,
    cursor = 0,
    states = [],
    copied
  const react = {
    useSyncExternalStore: (_, snapshot) => snapshot(),
    createElement: (tag, props, ...children) => ({ tag, props, children }),
    useEffect() {},
    useState(value) {
      const i = cursor++
      return [states[i] ?? value, (next) => (states[i] = next)]
    },
  }
  const window = {
    __ModuleLoader__: {
      load({ factory }) {
        factory(() => react).apply({
          slots: {
            inject: (_, fn) => fn(),
            register: (slot, component) => {
              if (slot.name === 'tool.call.toolview') Card = component
            },
          },
        })
      },
    },
  }
  runInNewContext(readFileSync(new URL('client.js', import.meta.url), 'utf8'), {
    window,
    navigator: {
      clipboard: {
        writeText: async (value) => {
          copied = value
        },
      },
    },
  })
  apply({
    tools: {
      register: (definition) => {
        tool = definition
      },
    },
  })
  const nft = {
    from: '0x' + '0'.repeat(40),
    to: address,
    contractAddress: address,
    hash: target,
    tokenID: '0',
    tokenSymbol: 'Visit: t.me/example',
    tokenValue: '5',
  }
  const id = '123456789012345678901234567890'
  const rows = [
    nft,
    { ...nft, from: address, to: nft.from, tokenID: id, tokenSymbol: 'ENS' },
    { ...nft, from: address, tokenID: '22', tokenSymbol: '' },
  ]
  mock(
    t,
    rows,
    rows,
    [],
    [{ ...nft, value: '12345678901234567890123', tokenDecimal: '2', tokenSymbol: 'ABC' }],
  )
  async function load(kind) {
    states = []
    const v = await lookup({ kind, target: address })
    return tool.output.presentationMeta({}, v)
  }
  let meta = await load('erc721')
  function render() {
    cursor = 0
    const elements = []
    function visit(node) {
      if (!node?.tag) return
      if (typeof node.tag === 'function') return visit(node.tag(node.props))
      elements.push(node)
      node.children.forEach(visit)
    }
    visit(Card({ phase: 'result', block: { meta, content: [] } }))
    return elements
  }
  const get = (text) => render().find((n) => n.children.includes(text))
  const summaries = () => render().filter((n) => n.tag === 'summary' && n.children.length > 1)
  const input = (type) => render().find((n) => n.props?.type === type)
  assert.equal(summaries().length, 3)
  assert.ok(get('铸造') && get('销毁') && get('自转') && get('#0') && get('疑似推广'))
  assert.ok(!JSON.stringify(summaries()).includes('t.me'))
  assert.ok(
    render()
      .filter((n) => n.tag === 'a')
      .every((n) => n.props.href.startsWith('https://etherscan.io/')),
  )
  input('checkbox').props.onChange({ target: { checked: true } })
  assert.equal(summaries().length, 2)
  get('转出 1').props.onClick()
  assert.equal(summaries().length, 1)
  assert.ok(get('#123456…567890'))
  await render()
    .find((n) => n.props?.['aria-label'] === '复制Token ID')
    .props.onClick()
  assert.equal(copied, id)
  input('search').props.onChange({ target: { value: '#' + id } })
  assert.equal(summaries().length, 1)
  input('search').props.onChange({ target: { value: 'absent' } })
  get('清除筛选').props.onClick()
  assert.equal(summaries().length, 3)
  meta = await load('erc1155')
  assert.ok(get('× 5'))
  meta = await load('erc721')
  assert.ok(get('该网络上没有查到转账记录。请核对地址和网络。'))
  meta = await load('transfers')
  assert.ok(get('123,456,789,012,345,678,901.23') && get('ABC'))
})

test('hourly quota returns 429 without retrying or exposing upstream content', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({
      id: 1,
      result: {
        isError: true,
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              error: 'Etherscan API proxy rate limit exceeded',
              details: { rateLimitScope: 'hourly' },
            }),
          },
        ],
      },
    }),
  )
  const req = {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-evmscan': '1' },
    async *[Symbol.asyncIterator]() {
      yield JSON.stringify({ kind: 'erc721', target: address })
    },
  }
  const res = {
    once() {},
    setHeader() {},
    end(value) {
      this.body = JSON.parse(value)
    },
  }
  await handleRequest(req, res)
  assert.equal(fetch.mock.callCount(), 1)
  assert.equal(res.statusCode, 429)
  assert.deepEqual(res.body, { error: 429, reason: 'hourly' })
})

test('DSH can resolve the localized plugin display names', () => {
  for (const lang of ['en', 'zh']) {
    const file = import.meta.resolve('dsh-evmscan/locale/' + lang + '.json')
    const { meta } = JSON.parse(readFileSync(new URL(file), 'utf8'))
    assert.equal(meta.title, 'DSH EVMScan')
    assert.ok(meta.description)
  }
})

test('address book keeps labels local, records only successful addresses with consent and supports clearing', async () => {
  const calls = []
  const { render, change, press, window, submit, field, button } = sidebar(async (_, init) => {
    const data = JSON.parse(init.body)
    calls.push(data)
    return Response.json(data, { status: data.target.endsWith('c') ? 502 : 200 })
  })
  const prefs = () => JSON.parse(window.localStorage['dsh-evmscan.preferences'] ?? '{}')
  const toggle = (checked) =>
    render()
      .find((n) => n.props?.type === 'checkbox')
      .props.onChange({ target: { checked } })
  const input = '公开地址 · 0x…'
  change(input, address)
  await submit()
  assert.equal(prefs().recent, undefined)
  press('地址簿')
  change('地址备注', 'Main')
  press('收藏地址')
  toggle(true)
  await submit()
  change(input, '0x' + 'A'.repeat(40))
  await submit()
  assert.equal(prefs().recent.length, 1)
  assert.equal(prefs().favorites[0].note, 'Main')
  assert.ok(!JSON.stringify(calls).includes('Main'))
  change(input, '0x' + 'c'.repeat(40))
  await submit()
  assert.equal(prefs().recent.length, 1)
  press('地址簿')
  render()
    .find((n) => n.props?.title === address)
    .props.onClick()
  assert.equal(field(input).props.value, address)
  press('地址簿')
  assert.equal(field('地址备注').props.value, 'Main')
  change('地址备注', 'Updated')
  press('保存备注')
  assert.deepEqual(prefs().favorites, [{ address, note: 'Updated' }])
  press('删除')
  assert.deepEqual(prefs().recent, [])
  await submit()
  press('地址簿')
  press('清空记录')
  assert.deepEqual(prefs().recent, [])
  for (let i = 0; i < 12; i++) {
    change(input, '0x' + (i + 1).toString(16).padStart(40, '0'))
    await submit()
  }
  assert.equal(prefs().recent.length, 10)
  press('地址簿')
  toggle(false)
  assert.deepEqual(prefs().recent, [])
  assert.equal(prefs().favorites.length, 1)
  press('取消收藏')
  assert.deepEqual(prefs().favorites, [])
  toggle(true)
  press('币种查询')
  press('交易解析')
  assert.equal(button('地址簿'), undefined)
  change('公开交易哈希', target)
  await submit()
  assert.ok(!JSON.stringify(prefs()).includes(target))
})
test('pinning a network and setting a preferred token stay chain-specific', () => {
  const { press, button, chains } = sidebar()
  press('全部 (30)')
  press('Gnosis · 100')
  press('置顶网络')
  press('收起')
  press('Ethereum · 1')
  assert.equal(chains()[0].props['aria-label'], 'Gnosis · 100')
  press('选择币种 · ETH · 原生币')
  press('USDC')
  press('设为默认')
  press('BNB Smart Chain · 56')
  assert.ok(button('选择币种 · BNB · 原生币'))
  press('Ethereum · 1')
  assert.ok(button('选择币种 · USDC'))
  press('恢复默认原生币')
  assert.ok(button('选择币种 · ETH · 原生币'))
  press('Gnosis · 100')
  press('取消置顶')
  press('Ethereum · 1')
  assert.equal(chains().length, 7)
})
test('retry only repeats the failed chain and keeps successful results', async () => {
  const calls = []
  const { submit, press, change, render, button } = sidebar(async (_, init) => {
    const args = JSON.parse(init.body)
    calls.push(args.chainid)
    return Response.json(args, { status: calls.length === 2 ? 504 : 200 })
  })
  press('币种查询')
  press('多链对比')
  change('公开地址 · 0x…', address)
  await submit()
  assert.ok(render().some((n) => n.children.includes('查询超时，请重试。')))
  await button('重试').props.onClick({ preventDefault() {} })
  assert.deepEqual(calls, ['1', '56', '137', '56'])
  assert.deepEqual(
    render()
      .filter((n) => n.props?.phase === 'result')
      .map((n) => n.props.block.meta.chainid),
    ['1', '56', '137'],
  )
})
test('route separates unsupported queries, timeouts, rate limits, and missing transactions', async (t) => {
  const responses = [
    new Response('', { status: 504 }),
    new Response('', { status: 429 }),
    Response.json({ id: 1, result: { structuredContent: { data: { ok: true, result: null } } } }),
  ]
  t.mock.method(globalThis, 'fetch', async () => responses.shift())
  for (const [args, status] of [
    [{ kind: 'trend', chainid: '11155111', target: address }, 422],
    [{ kind: 'holdings', target: address }, 504],
    [{ kind: 'holdings', target: address }, 429],
    [{ kind: 'tx', target }, 404],
    [{ kind: 'balance', target: 'bad' }, 400],
  ]) {
    const req = {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-evmscan': '1' },
      async *[Symbol.asyncIterator]() {
        yield JSON.stringify(args)
      },
    }
    const res = {
      once() {},
      setHeader() {},
      end(body) {
        this.body = JSON.parse(body)
      },
    }
    await handleRequest(req, res)
    assert.equal(res.statusCode, status)
    assert.deepEqual(res.body, {
      error: status,
      reason: { 400: 'invalid', 404: 'not_found', 422: 'unsupported', 429: 'rate', 504: 'timeout' }[status],
    })
  }
})

test('address book remains usable when local storage is blocked', () => {
  const { window, press, change, render, field } = sidebar()
  window.localStorage.setItem = () => {
    throw Error('disabled')
  }
  change('公开地址 · 0x…', address)
  press('地址簿')
  change('地址备注', 'Session')
  press('收藏地址')
  assert.ok(render().some((n) => n.props?.role === 'alert'))
  change('公开地址 · 0x…', '')
  press('地址簿')
  render()
    .find((n) => n.props?.title === address)
    .props.onClick()
  assert.equal(field('公开地址 · 0x…').props.value, address)
})

test('tool shares work without sharing cancellation, mutated values or expired results', async (t) => {
  let tool
  apply({
    tools: {
      register(def) {
        tool = def
      },
    },
  })
  let now = Date.now()
  t.mock.method(Date, 'now', () => now)
  mock(t, '1', '2', '3')
  const args = { kind: 'balance', target: '0x' + 'c'.repeat(40) }
  const ctrl = new AbortController()
  const first = tool.execute(args, { signal: ctrl.signal })
  const other = tool.execute(args)
  ctrl.abort()
  await assert.rejects(first, { name: 'AbortError' })
  const result = await other
  result.fields.原生余额 = 'mutated'
  assert.notEqual((await tool.execute(args)).fields.原生余额, 'mutated')
  assert.equal(fetch.mock.callCount(), 1)
  await tool.execute({ ...args, chainid: '10' })
  now += 10001
  await tool.execute(args)
  assert.equal(fetch.mock.callCount(), 3)
})

test('long Retry-After and failed requests do not suppress a later explicit retry', async (t) => {
  let tool
  apply({
    tools: {
      register(def) {
        tool = def
      },
    },
  })
  const args = { kind: 'erc721', target: address }
  const responses = [
    new Response('', { status: 429, headers: { 'Retry-After': '60' } }),
    Response.json({ id: 1, result: { structuredContent: { data: { ok: true, result: [] } } } }),
  ]
  t.mock.method(globalThis, 'fetch', async () => responses.shift())
  await assert.rejects(tool.execute(args), { status: 429 })
  assert.equal(fetch.mock.callCount(), 1)
  assert.deepEqual((await tool.execute(args)).details, [])
})

test('blocked holdings use one verified block and report missing presets without inventing zeros', async (t) => {
  let failed = false
  const blocks = new Set()
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (url.includes('blockscout')) return new Response('', { status: 403 })
    assert.equal(url, 'https://ethereum-rpc.publicnode.com')
    const { method, params } = JSON.parse(init.body)
    if (method === 'eth_chainId') return Response.json({ id: 1, result: '0x1' })
    if (method === 'eth_blockNumber') return Response.json({ id: 1, result: '0x100' })
    blocks.add(params[1])
    if (failed || params[0].to === coins[1].USDT) return Response.json({ id: 1, result: '0x' })
    return Response.json({
      id: 1,
      result: '0x' + (params[0].data === '0x313ce567' ? '6' : '0').padStart(64, '0'),
    })
  })
  const args = { kind: 'holdings', target: address }
  const result = await lookup(args)
  assert.equal(result.source, 'PublicNode')
  assert.equal(result.fields['仅预设代币（成功/总数）'], '4/5')
  assert.deepEqual([...blocks], ['0x100'])
  assert.equal(result.details.length, 4)
  assert.ok(result.details.every((d) => d.symbol !== 'USDT' && d.amount === '0'))
  failed = true
  await assert.rejects(lookup(args), { status: 403 })
})

test('last caller cancellation stops the provider and a new query starts fresh', async (t) => {
  let tool
  apply({
    tools: {
      register(def) {
        tool = def
      },
    },
  })
  const args = { kind: 'holdings', target: address, chainid: '10' }
  let signal
  t.mock.method(globalThis, 'fetch', async (_, init) => {
    if (signal) return Response.json({ items: [] })
    signal = init.signal
    return new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason)))
  })
  const ctrl = new AbortController()
  const task = tool.execute(args, { signal: ctrl.signal })
  ctrl.abort()
  await assert.rejects(task, { name: 'AbortError' })
  assert.equal(signal.aborted, true)
  assert.deepEqual((await tool.execute(args)).details, [])
})

test('delegation is exact, preserved in chat metadata, and never resolved as verified source', async (t) => {
  const delegate = '0x' + 'c'.repeat(40)
  let code = '0xef0100' + delegate.slice(2)
  let tool
  apply({
    tools: {
      register(def) {
        tool = def
      },
    },
  })
  const calls = []
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    const { method, params } = JSON.parse(init.body)
    calls.push(method)
    if (method === 'tools/call') {
      const result = params.name === 'get_native_balance' ? '0' : []
      return Response.json({ id: 1, result: { structuredContent: { data: { ok: true, result } } } })
    }
    if (method === 'eth_getCode') assert.deepEqual(params, [address, 'latest'])
    return Response.json({ id: 1, result: method === 'eth_chainId' ? '0x1' : code })
  })
  const contract = await lookup({ kind: 'contract', target: address })
  assert.deepEqual(contract.account, { type: 'delegated-eoa', delegate })
  assert.equal(contract.fields.合约, undefined)
  assert.ok(!calls.includes('tools/call'))
  assert.deepEqual(tool.output.presentationMeta({}, contract).data.account, contract.account)
  for (const [value, type] of [
    [code, 'delegated-eoa'],
    ['0x', 'no-code'],
    ['0x' + 'ab'.repeat(1024), 'contract'],
    [code + '00', 'contract'],
    ['0xef0100f', undefined],
    ['0xzz', undefined],
    ['0x' + 'aa'.repeat(65537), undefined],
  ]) {
    code = value
    const v = await lookup({ kind: 'address', target: address })
    assert.equal(v.account?.type, type)
    assert.equal(v.fields.原生余额, '0 ETH')
    if (!type) assert.equal(v.warnings[0].method, 'eth_getCode')
  }
  const other = Object.keys(networks).find((id) => !coins[id] && !networks[id][0].endsWith('Testnet'))
  calls.length = 0
  assert.equal((await lookup({ kind: 'address', target: address, chainid: other })).account, undefined)
  assert.deepEqual(calls, ['tools/call', 'tools/call'])
})

test('history falls back to validated recent Blockscout transactions and reports both provider failures', async (t) => {
  let status = 200
  const row = {
    from: { hash: address },
    to: null,
    hash: target,
    timestamp: '2023-11-14T22:13:20Z',
    value: '1',
    status: 'error',
    method: 'transfer',
  }
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (url.includes('blockscout')) {
      assert.equal(url, 'https://eth.blockscout.com/api/v2/addresses/' + address + '/transactions')
      assert.equal(init.redirect, 'error')
      return Response.json({ items: Array(6).fill(row) }, { status })
    }
    const { method, params } = JSON.parse(init.body)
    if (method !== 'tools/call')
      return Response.json({ id: 1, result: method === 'eth_chainId' ? '0x1' : '0x' })
    const data =
      params.name === 'get_transactions'
        ? { ok: false, details: { rateLimitScope: 'hourly' } }
        : { ok: true, result: '1' }
    return Response.json({ id: 1, result: { structuredContent: { data } } })
  })
  const run = () => lookup({ kind: 'address', target: address })
  const v = await run()
  assert.equal(v.details.length, 5)
  assert.equal(v.details[0].timeStamp, '1700000000')
  assert.equal(v.details[0].failed, true)
  assert.match(v.source, /Blockscout/)
  assert.deepEqual(v.warnings, [{ method: 'get_transactions', provider: 'Etherscan', code: 'hourly' }])
  row.from.hash = '0x' + 'c'.repeat(40)
  assert.equal((await run()).fields.最近普通交易, '未知')
  status = 504
  const failed = await run()
  assert.equal(failed.fields.最近普通交易, '未知')
  assert.equal(failed.details, undefined)
  assert.equal(failed.warnings[1].code, 'timeout')
})

test('preset holdings use bounded batches, network-specific precision and expiring chain checks', async (t) => {
  const { lookup } = await import('./index.js?holdings-cache')
  let now = Date.now(),
    active = 0,
    peak = 0
  t.mock.method(Date, 'now', () => now)
  const methods = []
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (url.includes('blockscout')) return new Response('', { status: 403 })
    const { method, params } = JSON.parse(init.body)
    methods.push(method)
    const id = url.includes('bsc-') ? 56 : url.includes('avalanche-') ? 43114 : 1
    if (method === 'eth_chainId') return Response.json({ id: 1, result: '0x' + id.toString(16) })
    if (method === 'eth_blockNumber') return Response.json({ id: 1, result: '0x10' })
    assert.equal(params[1], '0x10')
    assert.match(params[0].data, /^0x70a08231/)
    peak = Math.max(peak, ++active)
    await new Promise((resolve) => setImmediate(resolve))
    active--
    return Response.json({ id: 1, result: '0x' + '0'.repeat(64) })
  })
  const read = (chainid) => lookup({ kind: 'holdings', target: address, chainid })
  for (const [id, precision] of [
    ['56', 18],
    ['43114', 6],
    ['1', 6],
  ]) {
    const result = await read(id)
    assert.equal(result.source, 'PublicNode')
    assert.equal(result.details.length, Object.keys(coins[id]).length)
    assert.equal(result.details[0].decimals, precision)
    assert.ok(result.details.every((item) => item.amount === '0'))
  }
  assert.equal(peak, 3)
  assert.equal(methods.filter((m) => m === 'eth_call').length, 10)
  await read('1')
  assert.equal(methods.filter((m) => m === 'eth_chainId').length, 3)
  now += 60001
  await read('1')
  assert.equal(methods.filter((m) => m === 'eth_chainId').length, 4)
})

test('Base Sepolia native fallback and preset holdings verify the testnet RPC', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (url.includes('etherscan')) return new Response('', { status: 403 })
    assert.equal(url, 'https://sepolia.base.org')
    const { method, params } = JSON.parse(init.body)
    const values = { eth_chainId: '0x14a34', eth_blockNumber: '0x30', eth_getBalance: '0x1' }
    return Response.json({
      id: 1,
      result: values[method] ?? '0x' + (params[0].data === '0x313ce567' ? '6' : '1').padStart(64, '0'),
    })
  })
  const args = { chainid: '84532', target: address }
  const balance = await lookup({ ...args, kind: 'balance' })
  assert.equal(balance.source, 'sepolia.base.org')
  assert.match(balance.fields.原生余额, /0001 ETH$/)
  const holdings = await lookup({ ...args, kind: 'holdings' })
  assert.equal(holdings.source, 'sepolia.base.org')
  assert.equal(holdings.details[0].amount, '0.000001')
})

test('all request errors include a stable reason', async () => {
  for (const [method, type, body, status, reason] of [
    ['GET', 'application/json', '', 405, 'method'],
    ['POST', 'text/plain', '', 415, 'content_type'],
    ['POST', 'application/json', 'x'.repeat(3073), 413, 'too_large'],
  ]) {
    const res = {
      once() {},
      setHeader() {},
      end(value) {
        this.body = JSON.parse(value)
      },
    }
    await handleRequest(
      {
        method,
        headers: { 'content-type': type, 'x-evmscan': '1' },
        async *[Symbol.asyncIterator]() {
          yield body
        },
      },
      res,
    )
    assert.deepEqual(res.body, { error: status, reason })
  }
})

test('preset precision expires, never reuses failures, and cancellations stop subsequent batches', async (t) => {
  const { lookup } = await import('./index.js?metadata-cache')
  const args = { kind: 'holdings', chainid: '97', target: address }
  let now = Date.now(),
    precisions = 0,
    balances = 0
  const ctrl = new AbortController()
  t.mock.method(Date, 'now', () => now)
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (url.includes('blockscout')) return new Response('', { status: 403 })
    const { method, params } = JSON.parse(init.body)
    if (method === 'eth_chainId')
      return Response.json({ id: 1, result: url.includes('ethereum') ? '0x1' : '0x61' })
    if (method === 'eth_blockNumber') return Response.json({ id: 1, result: '0x22' })
    if (url.includes('ethereum')) {
      balances++
      ctrl.abort()
    }
    const precision = params[0].data === '0x313ce567'
    if (precision && ++precisions === 1) return Response.json({ id: 1, result: '0x' })
    return Response.json({ id: 1, result: '0x' + (precision ? '12' : '1').padStart(64, '0') })
  })
  await assert.rejects(lookup(args), { status: 502 })
  await lookup(args)
  await lookup(args)
  assert.equal(precisions, 2)
  now += 300001
  await lookup(args)
  assert.equal(precisions, 3)
  await assert.rejects(lookup({ ...args, chainid: '1' }, { signal: ctrl.signal }), { name: 'AbortError' })
  assert.ok(balances > 0 && balances <= 3)
})

test('secondary timeouts preserve primary values without exposing upstream text', async (t) => {
  mock(t, tx, new DOMException('hidden provider text', 'TimeoutError'))
  const v = await lookup({ kind: 'tx', target })
  assert.equal(v.fields.状态, '暂无回执')
  assert.deepEqual(v.warnings, [
    { provider: 'Etherscan', method: 'get_transaction_receipt', code: 'timeout' },
  ])
  assert.ok(!JSON.stringify(v).includes('hidden provider text'))
})

function installed(config, credentials) {
  let tool, route
  apply(
    {
      tools: {
        register(def) {
          tool = def
        },
      },
      inject([key], fn) {
        if (key === 'credentials' && !credentials) return
        fn({
          effect: (run) => run(),
          credentials,
          webServer: {
            register: (r) => {
              route = r
            },
          },
        })
      },
    },
    config,
  )
  return {
    tool,
    async post(args) {
      let body
      await route.handler(
        {
          headers: { 'content-type': 'application/json', 'x-evmscan': '1' },
          method: 'POST',
          async *[Symbol.asyncIterator]() {
            yield JSON.stringify(args)
          },
        },
        {
          once() {},
          setHeader() {},
          end(v) {
            body = JSON.parse(v)
          },
        },
      )
      return body
    },
  }
}

test('Config validates limits and applies one policy to both entry points', async (t) => {
  const { validate } = Config['~standard']
  assert.equal(validate({}).value.requestTimeoutMs, 25000)
  for (const bad of [
    { trendBlocks: 5 },
    { transferLimit: 51 },
    { cacheTtlMs: -1 },
    { maxResponseBytes: 8000001 },
    { apiKey: 'secret' },
    { enableBlockscoutFallback: 0 },
  ])
    assert.ok(validate(bad).issues)
  const { tool, post } = installed({
    enableBlockscoutFallback: false,
    enablePublicNodeFallback: false,
    cacheMaxEntries: 0,
  })
  const catalog = await post({ kind: 'networks' })
  for (const key of ['holdings', 'scouts', 'rpc']) assert.deepEqual(catalog[key], [])
  assert.deepEqual(catalog.coins, {})
  mock(t, '1', '2')
  const args = { kind: 'balance', target: address }
  assert.equal((await tool.execute(args)).data.nativeBalance.wei, '1')
  assert.equal((await post(args)).data.nativeBalance.wei, '2')
  assert.equal((await post({ ...args, kind: 'holdings' })).error, 422)
  await assert.rejects(tool.execute({ ...args, kind: 'trend' }), { status: 422 })
  assert.equal(fetch.mock.callCount(), 2)
})

test('host credential stays out of results and failures, cached reads preserve timestamp', async (t) => {
  let key = 'test-credential',
    fail = false
  const { tool, post } = installed(
    {},
    {
      async readRecord(id) {
        assert.equal(id, 'evmscan/etherscan')
        if (fail) throw Error(key)
        return { kind: 'api-key', key }
      },
    },
  )
  const args = { kind: 'balance', target: address }
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(url, 'https://mcp.etherscan.io/mcp')
    assert.equal(init.headers.Authorization, 'Bearer ' + key)
    assert.ok(!init.body.includes(key))
    return Response.json({ id: 1, result: { structuredContent: { data: { ok: true, result: '42' } } } })
  })
  const catalog = await post({ kind: 'networks' })
  assert.equal(catalog.keyed, true)
  const value = await tool.execute(args)
  const cached = await post(args)
  assert.equal(fetch.mock.callCount(), 1)
  assert.deepEqual(cached.meta, { ...value.meta, cached: true })
  assert.equal(value.meta.cached, false)
  assert.equal(cached.fields, undefined)
  assert.ok(
    !JSON.stringify([value, cached, catalog, tool.output.presentationMeta(args, value)]).includes(key),
  )
  key = 'new-credential'
  await tool.execute({ ...args, chainid: '10' })
  assert.equal(fetch.mock.callCount(), 2)
  fail = true
  await assert.rejects(tool.execute(args), { message: 'evmscan.unavailable' })
  assert.deepEqual(await post(args), { error: 502, reason: 'unavailable' })
})

test('v2 data keys, JSON schema and card bounds for every query', async (t) => {
  const { tool } = installed({ transferLimit: 1, addressTxLimit: 1, trendBlocks: 32 })
  const schema = tool.output.schema
  const validate = process.env.DSH_SCHEMA_MODULE
    ? (await import(process.env.DSH_SCHEMA_MODULE)).validateJsonSchemaValue
    : null
  const item = {
    from: address,
    to: address,
    hash: target,
    value: '1',
    tokenDecimal: '0',
    contractAddress: address,
    tokenID: '42',
  }
  const records = {
    get_native_balance: '1',
    get_transactions: [item, item],
    get_transaction_by_hash: tx,
    get_transaction_receipt: {
      transactionHash: target,
      status: '0x1',
      gasUsed: '1',
      effectiveGasPrice: '1',
      logs: [],
    },
    get_contract_source: [{ SourceCode: 'text' }],
    get_token_transfers: [item, item],
  }
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (url.includes('blockscout')) return Response.json({ items: [] })
    const { method, params } = JSON.parse(init.body)
    if (method === 'tools/call')
      return Response.json({
        id: 1,
        result: { structuredContent: { data: { ok: true, result: records[params.name] } } },
      })
    const rpc = {
      eth_getCode: '0x',
      eth_chainId: '0x1',
      eth_getBalance: '0x1',
      eth_blockNumber: '0x80',
      eth_call: '0x' + '0'.repeat(63) + '1',
    }
    return Response.json({ id: 1, result: rpc[method] })
  })
  const keys = {
    address: ['account', 'nativeBalance', 'recentTransactions'],
    balance: ['nativeBalance'],
    token: ['token'],
    tx: ['transaction'],
    contract: ['account', 'contract'],
    holdings: ['holdings'],
    trend: ['trend'],
    transfers: ['transfers'],
    erc721: ['transfers'],
    erc1155: ['transfers'],
  }
  assert.deepEqual(Object.keys(keys).sort(), [...schema.properties.kind.enum].sort())
  for (const [kind, expected] of Object.entries(keys)) {
    const args = {
      kind,
      target: kind === 'tx' ? target : address,
      ...(kind === 'token' ? { token: address } : {}),
    }
    const v = await tool.execute(args)
    const output = JSON.parse(tool.output.render(args, v)[0].text)
    assert.deepEqual(Object.keys(output), schema.required)
    assert.equal(output.schemaVersion, 2)
    assert.deepEqual(Object.keys(output.data).sort(), [...expected, 'warnings'].sort())
    assert.deepEqual(Object.keys(output.meta).sort(), ['asOfBlock', 'cached', 'fetchedAt', 'sources'])
    assert.ok(Number.isFinite(Date.parse(output.meta.fetchedAt)))
    assert.doesNotMatch(JSON.stringify(output), /[一-龥]/u)
    if (validate) assert.deepEqual(validate(schema, output), [], kind)
    const card = tool.output.presentationMeta(args, v)
    assert.deepEqual(card, output)
    if (kind === 'trend')
      assert.deepEqual(
        card.data.trend.samples.map((s) => s.block),
        ['96', '104', '112', '120', '128'],
      )
    if (kind === 'address') assert.equal(card.data.recentTransactions.count, 1)
    if (card.data.transfers) assert.equal(card.data.transfers.items.length, 1)
    if (kind === 'holdings') {
      v.data.holdings.items = [{ name: 'x'.repeat(50000) }]
      const brief = tool.output.presentationMeta(args, v)
      assert.equal(brief.truncated, true)
      assert.ok(JSON.stringify(brief).length < 1024)
    }
  }
})

test('a stalled optional RPC cannot consume the primary lookup budget', async (t) => {
  const { tool } = installed({ requestTimeoutMs: 1000 })
  t.mock.method(globalThis, 'fetch', async (url, { signal, body }) => {
    if (!url.includes('etherscan'))
      return new Promise((_, reject) => {
        const timer = setTimeout(() => reject(Error('RPC stalled')), 1500)
        signal.addEventListener(
          'abort',
          () => {
            clearTimeout(timer)
            reject(signal.reason)
          },
          { once: true },
        )
      })
    signal.throwIfAborted()
    const result = JSON.parse(body).params.name === 'get_native_balance' ? '7' : []
    return Response.json({ id: 1, result: { structuredContent: { data: { ok: true, result } } } })
  })
  const { data } = await tool.execute({ kind: 'address', target: address })
  assert.equal(data.nativeBalance.wei, '7')
  assert.equal(data.warnings[0].code, 'timeout')
})

test('credential reads honor cancellation and timeout, including the catalog', async (t) => {
  const { tool, post } = installed({ requestTimeoutMs: 1000 }, { readRecord: () => new Promise(() => {}) })
  mock(t)
  const args = { kind: 'balance', target: address }
  const controller = new AbortController()
  const pending = tool.execute(args, { signal: controller.signal })
  controller.abort()
  const timer = setTimeout(() => {}, 2000)
  try {
    await assert.rejects(pending, { name: 'AbortError' })
    const [catalog, lookup] = await Promise.all([post({ kind: 'networks' }), post(args)])
    assert.equal(catalog.keyed, null)
    assert.ok(catalog.networks['1'])
    assert.deepEqual(lookup, { error: 504, reason: 'timeout' })
    assert.equal(fetch.mock.callCount(), 0)
  } finally {
    clearTimeout(timer)
  }
})

test('deadline during retry backoff retains the timeout reason', async (t) => {
  const { post } = installed({ requestTimeoutMs: 1000 })
  t.mock.method(
    globalThis,
    'fetch',
    async () => new Response('', { status: 429, headers: { 'Retry-After': '2' } }),
  )
  assert.deepEqual(await post({ kind: 'transfers', target: address }), { error: 504, reason: 'timeout' })
  assert.equal(fetch.mock.callCount(), 1)
})

test('RPC and Blockscout queries do not depend on the credential service', async (t) => {
  const credentials = {
    readRecord: t.mock.fn(async () => {
      throw Error('offline')
    }),
  }
  const { tool, post } = installed({}, credentials)
  t.mock.method(globalThis, 'fetch', async (url, { body }) => {
    if (url.includes('blockscout')) return Response.json({ items: [] })
    const { method } = JSON.parse(body)
    return Response.json({
      id: 1,
      result: {
        eth_chainId: '0x1',
        eth_blockNumber: '0x80',
        eth_getBalance: '0x1',
        eth_call: '0x' + '0'.repeat(63) + '1',
      }[method],
    })
  })
  for (const args of [
    { kind: 'holdings' },
    { kind: 'trend' },
    { kind: 'token', token: address },
    { kind: 'balance', coin: 'USDC' },
  ]) {
    assert.equal((await tool.execute({ ...args, target: address })).schemaVersion, 2)
  }
  assert.equal(credentials.readRecord.mock.callCount(), 0)
  const catalog = await post({ kind: 'networks' })
  assert.equal(catalog.keyed, null)
  assert.ok(catalog.rpc.includes('1'))
})

test('the caller deadline survives out-of-order credential resolution', async (t) => {
  const deadlines = []
  t.mock.method(AbortSignal, 'timeout', () => {
    const ctrl = new AbortController()
    deadlines.push(ctrl)
    return ctrl.signal
  })
  const credential = Promise.withResolvers()
  const result = Promise.withResolvers()
  const started = Promise.withResolvers()
  let first = true
  const { tool } = installed(
    {},
    {
      readRecord() {
        if (first) {
          first = false
          return credential.promise
        }
      },
    },
  )
  t.mock.method(globalThis, 'fetch', async () => {
    started.resolve()
    return result.promise
  })
  const args = { kind: 'transfers', target: address }
  const early = tool.execute(args)
  const late = tool.execute(args)
  await started.promise
  credential.resolve()
  await new Promise((resolve) => setImmediate(resolve))
  deadlines[0].abort(new DOMException('Timed out', 'TimeoutError'))
  result.resolve(Response.json({ id: 1, result: { structuredContent: { data: { ok: true, result: [] } } } }))
  await assert.rejects(early, { status: 504 })
  assert.equal((await late).kind, 'transfers')
  assert.equal(fetch.mock.callCount(), 1)
})

test('a later waiter can finish after the first caller times out', async (t) => {
  const deadlines = []
  t.mock.method(AbortSignal, 'timeout', () => {
    const ctrl = new AbortController()
    deadlines.push(ctrl)
    return ctrl.signal
  })
  const result = Promise.withResolvers()
  let upstream
  t.mock.method(globalThis, 'fetch', async (_, init) => {
    upstream = init.signal
    return result.promise
  })
  const { tool } = installed()
  const args = { kind: 'transfers', target: address }
  const early = tool.execute(args)
  const late = tool.execute(args)
  deadlines[0].abort(new DOMException('Timed out', 'TimeoutError'))
  await assert.rejects(early, { status: 504 })
  assert.equal(upstream.aborted, false)
  result.resolve(Response.json({ id: 1, result: { structuredContent: { data: { ok: true, result: [] } } } }))
  assert.equal((await late).kind, 'transfers')
  assert.equal(fetch.mock.callCount(), 1)
})

test('stalled receipt and history fallback preserve the transaction and balance', async (t) => {
  const { tool } = installed({ requestTimeoutMs: 1000, enablePublicNodeFallback: false })
  t.mock.method(globalThis, 'fetch', async (url, { body, signal }) => {
    const method = body && JSON.parse(body).params.name
    if (method === 'get_transactions') return new Response('', { status: 403 })
    if (method === 'get_native_balance' || method === 'get_transaction_by_hash') {
      const result = method === 'get_native_balance' ? '7' : tx
      return Response.json({ id: 1, result: { structuredContent: { data: { ok: true, result } } } })
    }
    return new Promise((_, reject) => {
      const timer = setTimeout(() => reject(Error('stalled')), 1500)
      signal.addEventListener(
        'abort',
        () => {
          clearTimeout(timer)
          reject(signal.reason)
        },
        { once: true },
      )
    })
  })
  const [a, b] = await Promise.all([
    tool.execute({ kind: 'address', target: address }),
    tool.execute({ kind: 'tx', target }),
  ])
  assert.equal(a.data.nativeBalance.wei, '7')
  assert.equal(a.data.recentTransactions.status, 'unavailable')
  assert.equal(a.data.warnings.at(-1).provider, 'Blockscout')
  assert.equal(b.data.transaction.status, 'unavailable')
  for (const result of [a, b]) assert.equal(result.data.warnings.at(-1).code, 'timeout')
})

test('v1.9 paginated transfers and address history keep bounded params', async (t) => {
  const { tool } = installed({ transferLimit: 2, addressTxLimit: 2 })
  assert.deepEqual(
    Object.keys(tool.parameters.properties).filter((k) => ['page', 'limit', 'cursor'].includes(k)),
    ['page', 'limit', 'cursor'],
  )
  const calls = []
  const item = {
    from: address,
    to: address,
    hash: target,
    timeStamp: '1',
    value: '1',
    tokenDecimal: '0',
    contractAddress: address,
    tokenSymbol: 'TKN',
    logIndex: '0',
    tokenID: '1',
  }
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    const body = JSON.parse(init.body)
    if (body.method !== 'tools/call') throw Error('unexpected rpc ' + body.method)
    calls.push({ name: body.params.name, args: body.params.arguments })
    const result =
      body.params.name === 'get_token_transfers'
        ? [item, item, item]
        : body.params.name === 'get_transactions'
          ? [item, item]
          : '0'
    return Response.json({ id: 1, result: { structuredContent: { data: { ok: true, result } } } })
  })
  const transfers = await tool.execute({ kind: 'transfers', target: address, page: 2, limit: 3 })
  assert.equal(calls[0].name, 'get_token_transfers')
  assert.equal(calls[0].args.page, 2)
  assert.equal(calls[0].args.offset, 3)
  assert.deepEqual(transfers.data.transfers.pagination, {
    page: 2,
    limit: 3,
    hasMore: true,
    nextPage: 3,
  })
  assert.equal(transfers.data.transfers.items.length, 3)
  assert.equal(transfers.data.transfers.items[0].logIndex, '0')

  const last = await tool.execute({ kind: 'transfers', target: address, page: 20, limit: 3 })
  assert.deepEqual(last.data.transfers.pagination, {
    page: 20,
    limit: 3,
    hasMore: false,
    nextPage: null,
  })

  calls.length = 0
  const addressPage = await tool.execute({ kind: 'address', target: address, page: 2, limit: 2 })
  const txCall = calls.find((c) => c.name === 'get_transactions')
  assert.equal(txCall.args.page, 2)
  assert.equal(txCall.args.offset, 2)
  assert.deepEqual(addressPage.data.recentTransactions.pagination, {
    page: 2,
    limit: 2,
    hasMore: true,
    nextPage: 3,
  })
  for (const bad of [
    { page: 0 },
    { page: 21 },
    { limit: 0 },
    { limit: 51 },
    { kind: 'balance', page: 2 },
    { cursor: 'x' },
  ]) {
    await assert.rejects(tool.execute({ kind: 'transfers', target: address, ...bad }), { status: 400 })
  }
})

test('Blockscout holdings cursor round-trips safely', async (t) => {
  const urls = []
  let tool
  apply({ tools: { register: (def) => (tool = def) } })
  t.mock.method(globalThis, 'fetch', async (url) => {
    urls.push(String(url))
    return Response.json(
      urls.length === 1
        ? {
            items: [
              {
                token: { address_hash: address, symbol: 'USDC', name: 'USD Coin', decimals: '6' },
                value: '12',
              },
            ],
            next_page_params: { id: 42, name: 'USDC' },
          }
        : { items: [], next_page_params: null },
    )
  })
  const first = await tool.execute({ kind: 'holdings', target: address })
  const cursor = first.data.holdings.nextCursor
  assert.equal(typeof cursor, 'string')
  assert.equal(first.data.holdings.more, true)
  assert.match(urls[0], /\/api\/v2\/addresses\/0x[a]+\/tokens\?type=ERC-20$/)
  const second = await tool.execute({ kind: 'holdings', target: address, cursor })
  assert.equal(urls.length, 2)
  assert.match(urls[1], /[?&]id=42(?:&|$)/)
  assert.match(urls[1], /name=USDC/)
  assert.equal(second.data.holdings.nextCursor, null)
  assert.equal(second.data.holdings.more, false)
  await assert.rejects(tool.execute({ kind: 'holdings', target: address, cursor: 'bad cursor' }), {
    status: 400,
  })
  await assert.rejects(
    tool.execute({ kind: 'holdings', target: address, cursor: Buffer.from('[]').toString('base64url') }),
    { status: 400 },
  )
})

test('contract summary reports no-code accounts without calling contract source', async (t) => {
  const methods = []
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    const body = JSON.parse(init.body)
    methods.push(body.method)
    if (body.method === 'tools/call') throw Error('unexpected etherscan')
    if (body.method === 'eth_chainId') return Response.json({ id: 1, result: '0x1' })
    if (body.method === 'eth_getCode') return Response.json({ id: 1, result: '0x' })
    throw Error('unexpected')
  })
  const v = await lookup({ kind: 'contract', target: address })
  assert.equal(v.data.contract, null)
  assert.deepEqual(v.data.account, { type: 'no-code' })
  assert.equal(v.fields.账户类型, '无字节码')
  assert.ok(methods.includes('eth_getCode'))
  assert.ok(!methods.includes('tools/call'))
})

test('optional eth_getCode timeout warns but still allows primary result caching', async (t) => {
  const { tool } = installed({
    requestTimeoutMs: 1000,
    cacheTtlMs: 10000,
    cacheMaxEntries: 8,
    enablePublicNodeFallback: true,
  })
  const counts = { tools: 0, rpc: 0 }
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    const body = JSON.parse(init.body)
    if (url.includes('publicnode')) {
      counts.rpc++
      if (body.method === 'eth_chainId') return Response.json({ id: 1, result: '0x1' })
      if (body.method === 'eth_getCode') {
        return new Promise((_, reject) => {
          const abort = () => reject(init.signal.reason)
          if (init.signal.aborted) abort()
          else init.signal.addEventListener('abort', abort, { once: true })
        })
      }
      throw Error('unexpected rpc ' + body.method)
    }
    counts.tools++
    const result = body.params.name === 'get_native_balance' ? '5' : []
    return Response.json({ id: 1, result: { structuredContent: { data: { ok: true, result } } } })
  })
  const args = { kind: 'address', target: address }
  const first = await tool.execute(args)
  assert.equal(first.meta.cached, false)
  assert.equal(first.data.nativeBalance.amount, '0.000000000000000005')
  assert.ok(first.data.warnings.some((w) => w.method === 'eth_getCode' && w.code === 'timeout'))
  const before = { ...counts }
  const second = await tool.execute(args)
  assert.equal(second.meta.cached, true)
  assert.deepEqual(counts, before)
  assert.equal(second.data.nativeBalance.amount, '0.000000000000000005')
})

test('unpriced holdings and long cursors survive the sidebar route without changing token type', async (t) => {
  const { post } = installed()
  const args = { kind: 'holdings', target: address }
  const params = { id: 7, fiat_value: null, value: '123', a: 'a'.repeat(500), b: 'b'.repeat(500) }
  const urls = []
  t.mock.method(globalThis, 'fetch', async (url) => {
    urls.push(new URL(url))
    return Response.json({ items: [], next_page_params: params })
  })
  const first = await post(args)
  const cursor = first.data.holdings.nextCursor
  assert.ok(cursor.length > 1024)
  assert.equal((await post({ ...args, cursor })).error, 502)
  const query = urls[1].searchParams
  assert.equal(query.has('fiat_value'), false)
  assert.equal(query.get('value'), '123')
  assert.equal(query.get('type'), 'ERC-20')
  for (const bad of [{ type: 'ERC-721' }, {}, { id: [] }]) {
    const cursor = Buffer.from(JSON.stringify(bad)).toString('base64url')
    assert.equal((await post({ ...args, cursor })).error, 400)
  }
  assert.equal(urls.length, 2)
})
