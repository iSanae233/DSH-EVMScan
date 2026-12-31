import { test as base, expect } from '@playwright/test'
import { buildSync } from 'esbuild'
import { handleRequest, networks } from '../../index.js'

const script = buildSync({ entryPoints: ['host.js'], bundle: true, write: false }).outputFiles[0].text
const origin = 'https://dsh.test/'
const address = '0x' + 'a'.repeat(40)
const pagedAddress = '0x' + 'd'.repeat(40)
const tokenId = '1234567890123456789012345678901234567890'
const button = (page, name) => page.getByRole('button', { name, exact: typeof name === 'string' })
const target = (page) => page.getByLabel('Public address', { exact: false })
const prefs = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('dsh-evmscan.preferences')))

// Exercise the real catalog route. All chain responses below are deterministic fixtures.
async function catalog() {
  let body
  await handleRequest(
    {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-evmscan': '1' },
      async *[Symbol.asyncIterator]() {
        yield '{"kind":"networks"}'
      },
    },
    {
      once() {},
      setHeader() {},
      end(value) {
        body = value
      },
    },
  )
  return body
}

const test = base.extend({
  app: async ({ page }, use) => {
    const errors = []
    const calls = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error' && !m.text().startsWith('Failed to load resource:')) errors.push(m.text())
    })
    await page.route('**/*', async (route) => {
      const request = route.request()
      if (request.url() === origin)
        return route.fulfill({
          contentType: 'text/html',
          body: '<!doctype html><html lang="en"><meta name="color-scheme" content="light dark"><style>*{box-sizing:border-box}body{margin:0;font:15px system-ui}main{height:100vh}button,input{font:inherit}</style><main></main><script src="/host.js"></script>',
        })
      if (request.url() === origin + 'host.js')
        return route.fulfill({ contentType: 'text/javascript', body: script })
      if (request.url() !== origin + 'api/evmscan/lookup') {
        errors.push(request.url())
        return route.abort()
      }
      const args = request.postDataJSON()
      if (args.kind === 'networks')
        return route.fulfill({ contentType: 'application/json', body: await catalog() })
      calls.push(args)
      const { chainid, kind, target } = args
      if (chainid === '56' && calls.filter((c) => c.chainid === '56').length === 1)
        return route.fulfill({ status: 504, json: { error: 504 } })
      const [network, host] = networks[chainid]
      if (kind === 'holdings') {
        if (calls.length === 1) return route.fulfill({ status: 502, json: { reason: 'blocked' } })
        return route.fulfill({
          json: {
            chainid,
            network,
            kind,
            target,
            source: 'PublicNode',
            url: 'https://' + host + '/address/' + target,
            fields: { '仅预设代币（成功/总数）': '1/5' },
            details: [{ symbol: 'USDC', name: '', contract: address, amount: '0', raw: '0' }],
          },
        })
      }
      if (target === pagedAddress && kind === 'transfers') {
        const page = args.page ?? 1
        const limit = args.limit ?? 10
        const item = (n) => ({
          hash: '0x' + '1'.repeat(64),
          logIndex: String(n),
          from: address,
          to: target,
          contract: address,
          timeStamp: '1700000000',
          symbol: 'TEST',
          raw: '1',
          amount: '1',
          decimals: 0,
        })
        const items = page === 1 ? [item(1)] : [item(1), item(2)]
        return route.fulfill({
          json: {
            schemaVersion: 2,
            network,
            chainid,
            kind,
            target,
            url: 'https://' + host + '/address/' + target,
            meta: {
              fetchedAt: '2026-12-31T00:00:00.000Z',
              cached: false,
              sources: ['Etherscan'],
              asOfBlock: null,
            },
            data: {
              warnings: [],
              transfers: {
                standard: 'erc20',
                items,
                pagination: { page, limit, hasMore: page === 1, nextPage: page === 1 ? 2 : null },
              },
            },
          },
        })
      }
      const details =
        kind === 'erc721'
          ? [
              {
                hash: '0x' + '1'.repeat(64),
                from: '0x' + '0'.repeat(40),
                to: target,
                contract: '0x' + 'b'.repeat(40),
                symbol: 'Example',
                tokenId,
                raw: '1',
                timeStamp: '1700000000',
              },
            ]
          : undefined
      return route.fulfill({
        json: {
          chainid,
          network,
          kind,
          target,
          details,
          fields: { 余额: '123456.000000000000000001' },
          url: 'https://' + host + '/address/' + target,
        },
      })
    })
    await page.goto(origin)
    await expect(button(page, 'Ethereum · 1')).toBeVisible()
    await use({ calls })
    expect(errors).toEqual([])
  },
})

async function fits(page) {
  const overflow = await page
    .locator('main,main div,form,fieldset,section,summary,button')
    .evaluateAll((nodes) =>
      nodes
        .filter((n) => n.clientWidth && n.scrollWidth > n.clientWidth + 1)
        .map((n) => [n.tagName, n.scrollWidth - n.clientWidth, n.textContent.slice(0, 30)]),
    )
  expect(overflow).toEqual([])
}

test('keyboard language menu, host locale and disclosure', async ({ page, app }) => {
  const menu = button(page, 'Language · Follow DSH')
  await page.evaluate(() =>
    document.documentElement.style.setProperty('--dsw-alias-button-primary-fill', '#123456'),
  )
  await expect(button(page, 'Mainnet')).toHaveCSS('background-color', 'rgb(18, 52, 86)')
  await menu.press('Enter')
  await button(page, 'English').press('Escape')
  await expect(menu).toBeFocused()
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
  await page.evaluate(() => {
    window.setLocale('zh')
  })
  await button(page, '界面语言 · 跟随 DSH').click()
  await button(page, 'English').click()
  await page.reload()
  await expect(button(page, 'Language · English')).toBeVisible()
  await expect(page.getByText(/Etherscan Keyless/)).toBeHidden()
  await page.getByText('Query details').click()
  await expect(page.getByText(/Etherscan Keyless/)).toBeVisible()
  expect(app.calls).toHaveLength(0)
  await fits(page)
})

test('local address book, history consent and clearing', async ({ page, app }) => {
  await target(page).fill(address)
  await button(page, 'Addresses').click()
  const history = page.getByRole('checkbox')
  await expect(history).not.toBeChecked()
  await page.getByLabel('Address label').fill('Personal label')
  await button(page, 'Save address').click()
  const saved = await button(page, /Personal label/).boundingBox()
  const remove = await button(page, 'Unsave').boundingBox()
  expect(remove.y).toBeLessThan(saved.y + saved.height)
  await fits(page)
  await history.check()
  await button(page, 'Explore →').click()
  await expect(page.getByText('123,456.000000000000000001')).toBeVisible()
  expect(await prefs(page)).toMatchObject({ recent: [address] })
  await page.reload()
  await target(page).focus()
  await button(page, /Personal label/).click()
  await expect(target(page)).toHaveValue(address)
  await button(page, 'Addresses').click()
  await history.uncheck()
  expect(await prefs(page)).toMatchObject({ recent: [], favorites: [{ address, note: 'Personal label' }] })
  expect(app.calls).toEqual([{ kind: 'balance', target: address, chainid: '1', coin: 'native' }])
  await fits(page)
})

test('pinned networks and coin preferences survive reload without leaking to testnets', async ({
  page,
  app,
}) => {
  await button(page, 'All (30)').click()
  await button(page, 'Gnosis · 100').click()
  await expect(button(page, 'Less')).toBeVisible()
  await button(page, 'Pin network').click()
  await button(page, 'Ethereum · 1').click()
  await button(page, /Choose coin/).click()
  await button(page, 'USDC').click()
  await button(page, 'Set default').click()
  await page.reload()
  await expect(button(page, 'Choose coin · USDC')).toBeVisible()
  await expect(button(page, 'Gnosis · 100')).toBeVisible()
  await button(page, 'Testnet').click()
  const search = page.getByLabel('Search networks')
  await search.fill('84532')
  await search.press('Enter')
  await expect(button(page, 'Base Sepolia · 84532')).toHaveAttribute('aria-pressed', 'true')
  await button(page, 'Choose coin · ETH · Testnet native').click()
  await expect(button(page, 'USDC · Test token')).toBeVisible()
  await button(page, 'Custom ERC-20').click()
  await page.getByLabel('ERC-20 contract').fill(address)
  await button(page, 'Mainnet').click()
  await expect(button(page, 'Choose coin · USDC')).toBeVisible()
  await expect(page.getByLabel('ERC-20 contract')).toHaveCount(0)
  expect(app.calls).toHaveLength(0)
  await fits(page)
})

test('retry only the failed chain and preserve result order', async ({ page, app }) => {
  await button(page, 'Coin balance').click()
  await button(page, /^Compare/).click()
  await target(page).fill(address)
  await button(page, 'Explore →').click()
  await expect(page.getByRole('alert')).toContainText('timed out')
  await expect(page.locator('section')).toHaveCount(2)
  await button(page, 'Retry').click()
  await expect(page.locator('section')).toHaveText([/Ethereum/, /BNB Smart Chain/, /Polygon/])
  expect(app.calls.map((c) => c.chainid)).toEqual(['1', '56', '137', '56'])
  await fits(page)
})

test('NFT search, full token ID and local filters', async ({ page, app }) => {
  await button(page, 'Coin balance').click()
  await button(page, /^ERC-721 activity/).click()
  await target(page).fill(address)
  await button(page, 'Explore →').click()
  const search = page.getByLabel('Search transfers')
  const badge = page.locator('summary').filter({ hasText: 'Example' }).locator(':scope > span').first()
  await expect(badge).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await search.fill('#999')
  await expect(page.getByText('No matching transfers')).toBeVisible()
  await search.fill('#123')
  await page.locator('summary').filter({ hasText: 'Example' }).click()
  await expect(page.getByText(tokenId, { exact: true })).toBeVisible()
  expect(app.calls).toHaveLength(1)
  await fits(page)
})

test('keyboard saves a label without querying and Escape restores focus', async ({ page, app }) => {
  await target(page).fill(address)
  const book = button(page, 'Addresses')
  await book.press('Enter')
  const label = page.getByLabel('Address label')
  await label.fill('我的账户')
  await label.dispatchEvent('keydown', { key: 'Enter', isComposing: true })
  await expect(button(page, /我的账户/)).toHaveCount(0)
  await label.press('Enter')
  await expect(button(page, /我的账户/)).toBeVisible()
  await label.press('Escape')
  await expect(book).toBeFocused()
  await expect(book).toHaveAttribute('aria-expanded', 'false')
  await book.press('Enter')
  await button(page, /我的账户/).press('Enter')
  await expect(target(page)).toBeFocused()
  await expect(book).toHaveAttribute('aria-expanded', 'false')
  expect(app.calls).toHaveLength(0)
})

test('blocked holdings link to the explorer and show limited coverage after retry', async ({ page, app }) => {
  await button(page, 'Coin balance').click()
  await button(page, /^Holdings/).click()
  await target(page).fill(address)
  await button(page, 'Explore →').click()
  await expect(page.getByRole('alert')).toContainText('Blockscout denied access')
  await expect(page.getByRole('link', { name: /Open explorer/ })).toHaveAttribute(
    'href',
    'https://etherscan.io/address/' + address,
  )
  await button(page, 'Retry').click()
  await expect(page.getByText(/PublicNode · Preset balances only/)).toBeVisible()
  await expect(page.getByText('1/5', { exact: true })).toBeVisible()
  await fits(page)
})

test('keyless quota gives guidance without asking for credentials', async ({ page, app }) => {
  await page.route('**/api/evmscan/lookup', (route) =>
    route.fulfill({ status: 429, json: { error: 429, reason: 'etherscan' } }),
  )
  await target(page).fill(address)
  await button(page, 'Explore →').click()
  await expect(page.getByRole('alert')).toContainText('Etherscan rate limit')
  await expect(page.getByRole('alert')).toContainText('EVMSCAN_ETHERSCAN_KEY')
  await fits(page)
})

test('delegation badge, safe explorer link and partial history', async ({ page, app }) => {
  const delegate = '0x' + 'c'.repeat(40)
  await page.route('**/api/evmscan/lookup', (route) =>
    route.fulfill({
      json: {
        kind: 'address',
        chainid: '1',
        network: 'Ethereum',
        target: address,
        url: 'https://etherscan.io/address/' + address,
        account: { type: 'delegated-eoa', delegate },
        source: 'PublicNode',
        fields: { 原生余额: '1 ETH', 部分数据缺失: 'get_transactions' },
        warnings: [{ code: 'hourly', provider: 'Etherscan', method: 'get_transactions' }],
      },
    }),
  )
  await button(page, 'Coin balance').click()
  await button(page, 'Address').click()
  await target(page).fill(address)
  await button(page, 'Explore →').click()
  await expect(page.getByText('EOA · EIP-7702 delegation')).toBeVisible()
  await expect(page.getByRole('link', { name: /Delegate/ })).toHaveAttribute(
    'href',
    'https://etherscan.io/address/' + delegate,
  )
  await expect(page.getByText('History · Etherscan · hourly quota reached')).toBeVisible()
  await page.evaluate(() => {
    window.setLocale('zh')
  })
  await expect(page.getByText('EOA · EIP-7702 委托')).toBeVisible()
  await expect(page.getByText('交易历史 · Etherscan · 小时额度已用完')).toBeVisible()
  await fits(page)
})

test('holdings picker exposes BSC, Avalanche and only eligible testnets', async ({ page, app }) => {
  await button(page, 'Coin balance').click()
  await button(page, 'Holdings').click()
  await button(page, /BNB Smart Chain/).click()
  await expect(page.getByText(/Only preset tokens/)).toBeVisible()
  await button(page, /Avalanche C-Chain/).click()
  await button(page, 'Testnet').click()
  await button(page, 'Base Sepolia · 84532').click()
  await expect(button(page, 'Base Sepolia · 84532')).toHaveAttribute('aria-pressed', 'true')
  await fits(page)
})

test('invalid error bodies and hourly limits give actionable messages', async ({ page, app }) => {
  const cases = [
    [429, 'invalid', 'Rate limit reached'],
    [413, '{}', 'Request too large'],
    [415, '{}', 'Unsupported request format'],
    [429, '{"reason":"hourly"}', 'hourly quota reached'],
  ]
  let current
  await page.route('**/api/evmscan/lookup', (route) =>
    route.fulfill({ status: current[0], body: current[1] }),
  )
  await target(page).fill(address)
  for (current of cases) {
    await button(page, 'Explore →').click()
    await expect(page.getByRole('alert')).toContainText(current[2])
    if (current[1] !== 'invalid') await expect(button(page, 'Retry')).toHaveCount(0)
  }
  await fits(page)
})

test('chat replay follows locale, respects contrast and bounds untrusted links', async ({ page, app }) => {
  const common = {
    network: 'Ethereum',
    chainid: '1',
    target: address,
    url: 'https://etherscan.io/address/' + address,
  }
  const render = (kind, data) =>
    page.evaluate((meta) => window.card(meta), {
      ...common,
      kind,
      schemaVersion: 2,
      meta: { cached: true, fetchedAt: '2026-12-01T01:02:03Z', sources: ['PublicNode'], asOfBlock: '100' },
      data: { warnings: [], ...data },
    })
  await page.emulateMedia({ forcedColors: 'active' })
  await render('trend', {
    trend: {
      blocks: 64,
      samples: [36, 52, 68, 84, 100].map((block, i) => ({
        block: String(block),
        wei: String(i),
        balance: i + ' ETH',
      })),
    },
  })
  await expect(page.locator('figure circle')).toHaveCount(5)
  await expect(page.getByText(/Cached ·/)).toBeVisible()
  await fits(page)
  await page.evaluate(() => window.setLocale('zh'))
  await expect(page.locator('figcaption')).toContainText('原生余额')
  await render('holdings', {
    holdings: {
      scope: 'presets',
      total: 1,
      items: [{ symbol: 'USDT', contract: address, name: 'Tether', amount: '1' }],
    },
  })
  await expect(page.getByText('USDT')).toBeVisible()
  await fits(page)
  const tx = { from: address, to: null, hash: '0x' + 'f'.repeat(64), attemptedValue: '1 ETH', failed: false }
  await render('address', { recentTransactions: { status: 'available', count: 1, items: [tx] } })
  await expect(page.getByText('创建合约')).toBeVisible()
  await fits(page)
  await render('address', {
    recentTransactions: { status: 'available', count: 1, items: [{ ...tx, hash: 'https://example.com' }] },
  })
  await expect(page.getByText('创建合约')).toHaveCount(0)
  await page.evaluate((meta) => window.card(meta), {
    ...common,
    kind: 'balance',
    fields: { 原生余额: '42 ETH' },
  })
  await expect(page.getByText('42 ETH')).toBeVisible()
  expect(app.calls).toHaveLength(0)
})

test('load more appends the next transfer page and stops when exhausted', async ({ page, app }) => {
  await button(page, 'Coin balance').click()
  await button(page, /^ERC-20 transfers/).click()
  await target(page).fill(pagedAddress)
  await button(page, 'Explore →').click()
  const rows = page.locator('summary').filter({ hasText: 'TEST' })
  await expect(rows).toHaveCount(1)
  await button(page, 'Load more').click()
  await expect(rows).toHaveCount(2)
  await expect(page.getByText(/Multiple pages · First page/)).toBeVisible()
  expect(
    JSON.parse(await page.locator('pre').last().textContent()).map((p) => p.data.transfers.pagination.page),
  ).toEqual([1, 2])
  await expect(button(page, 'Load more')).toHaveCount(0)
  expect(app.calls.at(-1)).toMatchObject({
    kind: 'transfers',
    chainid: '1',
    target: pagedAddress,
    page: 2,
    limit: 10,
  })
  await fits(page)
})

test('Escape from a menu item closes query types and restores focus', async ({ page, app }) => {
  const trigger = button(page, 'Coin balance')
  await trigger.click()
  await button(page, 'Address').press('Escape')
  await expect(trigger).toBeFocused()
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  expect(app.calls).toHaveLength(0)
})

test('unavailable address pages preserve earlier rows and allow retry', async ({ page, app }) => {
  let attempt = 0
  await page.route('**/api/evmscan/lookup', (route) => {
    const { kind, chainid, target, page = 1 } = route.request().postDataJSON()
    const failed = page === 2 && ++attempt === 1
    const items = failed
      ? []
      : [
          {
            from: address,
            to: null,
            hash: '0x' + String(page).repeat(64),
            attemptedValue: page + ' ETH',
            failed: false,
          },
        ]
    return route.fulfill({
      json: {
        schemaVersion: 2,
        kind,
        network: 'Ethereum',
        chainid,
        target,
        url: 'https://etherscan.io/address/' + target,
        meta: { sources: ['Etherscan'] },
        data: {
          warnings: [],
          recentTransactions: {
            status: failed ? 'unavailable' : 'available',
            items,
            count: items.length,
            pagination: { page, limit: 1, nextPage: page === 1 ? 2 : null },
          },
        },
      },
    })
  })
  await button(page, 'Coin balance').click()
  await button(page, 'Address').click()
  await target(page).fill(address)
  await button(page, 'Explore →').click()
  await button(page, 'Load more').click()
  await expect(page.getByRole('alert')).toContainText('Could not load more')
  await expect(page.getByText('1 ETH', { exact: true })).toBeVisible()
  await button(page, 'Load more').click()
  await expect(page.getByText('2 ETH', { exact: true })).toBeVisible()
  await expect(button(page, 'Load more')).toHaveCount(0)
  await fits(page)
})

test('switching addresses cancels the pending transfer page', async ({ page, app }) => {
  const pending = Promise.withResolvers()
  await page.route('**/api/evmscan/lookup', (route) => {
    if (route.request().postDataJSON().page !== 2) return route.fallback()
    pending.resolve(route)
  })
  await button(page, 'Coin balance').click()
  await button(page, /^ERC-20 transfers/).click()
  await target(page).fill(pagedAddress)
  await button(page, 'Explore →').click()
  await button(page, 'Load more').click()
  const route = await pending.promise
  const cancelled = page.waitForEvent('requestfailed', (req) => req === route.request())
  await target(page).fill(address)
  await button(page, 'Explore →').click()
  await cancelled
  await expect(page.locator('summary').filter({ hasText: 'TEST' })).toHaveCount(0)
  await expect(button(page, 'Load more')).toHaveCount(0)
})
