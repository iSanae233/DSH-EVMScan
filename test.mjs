import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { lookup, apply, networks, coins, handleRequest } from './index.js'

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
  assert.deepEqual(JSON.parse(tool.output.render(args, v)[0].text), v)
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
  t.mock.method(globalThis, 'fetch', async (url) =>
    url.includes('etherscan') ? new Response('', { status: 403 }) : Response.json({ id: 1, result: '0x38' }),
  )
  await assert.rejects(lookup({ kind: 'balance', target: address }), /RPC 网络不匹配/)
})
test('fallback reports provider, cancellation stops requests', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url, init) =>
    url.includes('etherscan')
      ? new Response('', { status: 403 })
      : Response.json({ id: 1, result: JSON.parse(init.body).method === 'eth_chainId' ? '0x1' : '0x0' }),
  )
  const args = { kind: 'balance', target: address }
  assert.equal((await lookup(args)).source, 'PublicNode')
  await assert.rejects(lookup(args, { signal: AbortSignal.abort() }), { name: 'AbortError' })
  assert.equal(fetch.mock.callCount(), 3)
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
  assert.equal(rpc.mock.callCount(), 8)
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
  assert.deepEqual(res.body, { error: 429 })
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
    assert.deepEqual(res.body, status === 429 ? { error: 429, reason: 'rate' } : { error: status })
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
