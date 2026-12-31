window.__ModuleLoader__.load({
  id: 'dsh-evmscan',
  factory(require) {
    const { createElement: h } = require('react')
    const hosts = {
      1: 'etherscan.io',
      11155111: 'sepolia.etherscan.io',
      560048: 'hoodi.etherscan.io',
      56: 'bscscan.com',
      97: 'testnet.bscscan.com',
      137: 'polygonscan.com',
      80002: 'amoy.polygonscan.com',
      8453: 'basescan.org',
      84532: 'sepolia.basescan.org',
      42161: 'arbiscan.io',
      421614: 'sepolia.arbiscan.io',
      59144: 'lineascan.build',
      59141: 'sepolia.lineascan.build',
      10: 'optimistic.etherscan.io',
      11155420: 'sepolia-optimism.etherscan.io',
      43114: 'snowscan.xyz',
      199: 'bttcscan.com',
      1029: 'testnet.bttcscan.com',
      42220: 'celoscan.io',
      11142220: 'sepolia.celoscan.io',
      252: 'fraxscan.com',
      2523: 'hoodi.fraxscan.com',
      100: 'gnosisscan.io',
      5000: 'mantlescan.xyz',
      5003: 'sepolia.mantlescan.xyz',
      4352: 'memecorescan.io',
      43522: 'testnet.memecorescan.io',
      167000: 'taikoscan.io',
      167013: 'hoodi.taikoscan.io',
      50: 'xdcscan.com',
      51: 'testnet.xdcscan.com',
      480: 'worldscan.org',
      4801: 'sepolia.worldscan.org',
      146: 'sonicscan.org',
      14601: 'testnet.sonicscan.org',
      130: 'uniscan.xyz',
      1301: 'sepolia.uniscan.xyz',
      2741: 'abscan.org',
      80094: 'berascan.com',
      80069: 'testnet.berascan.com',
      143: 'monadscan.com',
      10143: 'testnet.monadscan.com',
      999: 'hyperevmscan.io',
      747474: 'katanascan.com',
      737373: 'bokuto.katanascan.com',
      1329: 'seiscan.io',
      1328: 'testnet.seiscan.io',
      988: 'stablescan.xyz',
      2201: 'testnet.stablescan.xyz',
      9745: 'plasmascan.to',
      9746: 'testnet.plasmascan.to',
      4326: 'mega.etherscan.io',
      6343: 'testnet-mega.etherscan.io',
      4663: 'robin.etherscan.io',
      5042: 'arc.etherscan.io',
    }
    const { useState, useEffect, useRef, useSyncExternalStore } = require('react')
    const modes = {
      address: ['地址概览', 'Address'],
      balance: ['币种查询', 'Coin balance'],
      compare: ['多链对比', 'Compare'],
      trend: ['余额趋势', 'Trend'],
      transfers: ['ERC-20 转账', 'ERC-20 transfers'],

      holdings: ['ERC-20 持仓', 'Holdings'],
      erc721: ['ERC-721 转账', 'ERC-721 activity'],
      erc1155: ['ERC-1155 转账', 'ERC-1155 activity'],
      tx: ['交易解析', 'Transaction'],
      contract: ['合约信息', 'Contract'],
    }
    const english = {
      币种: 'Coin',
      原生余额: 'Native balance',
      最近普通交易: 'Recent transactions',
      状态: 'Status',
      成功: 'Success',
      失败: 'Failed',
      请求金额: 'Requested value',
      发送方: 'From',
      接收方: 'To',
      区块: 'Block',
      调用选择器: 'Selector',
      日志数: 'Logs',
      '执行费（不含额外费用）': 'Execution fee',
      'Gas 用量': 'Gas used',
      合约: 'Contract',
      编译器: 'Compiler',
      源码: 'Source',
      可用: 'Available',
      不可用: 'Unavailable',
      代理实现: 'Implementation',
      起始余额: 'Initial balance',
      最新余额: 'Latest balance',
      区块跨度: 'Block interval',
      代币合约: 'Contract',
      余额: 'Balance',
      精度: 'Decimals',
      'ERC-20 持仓（本页）': 'Holdings on page',
      已加载持仓: 'Loaded holdings',
      还有更多: 'More results',
      '仅预设代币（成功/总数）': 'Presets only (checked/total)',
      是: 'Yes',
      否: 'No',
      匹配调用: 'Matched call',
      目标地址参数: 'Destination',
      '数量参数（原始单位）': 'Raw quantity',
      部分数据缺失: 'Incomplete result',
      暂无回执: 'Receipt unavailable',
      待确认: 'Pending',
      未知: 'Unknown',
    }
    // Group only the integer digits. Converting through Number would round token amounts.
    function displayAmount(value) {
      return value.replace(/^\d{4,80}(?=[. ]|$)/, (digits) => digits.replace(/\B(?=(\d{3})+$)/g, ','))
    }
    const warningReasons = {
      code: ['账户类型', 'Account type'],
      receipt: ['交易回执', 'Receipt'],
      history: ['交易历史', 'History'],
      hourly: ['小时额度已用完', 'hourly quota reached'],
      timeout: ['超时', 'timed out'],
      rate: ['请求过于频繁', 'rate limited'],
      unsupported: ['不支持', 'unsupported'],
      blocked: ['拒绝访问', 'access denied'],
    }
    function warningText(w, en) {
      const label =
        w?.method === 'eth_getCode' ? 'code' : w?.method === 'get_transaction_receipt' ? 'receipt' : 'history'
      const reason = w?.code === 'etherscan' ? 'rate' : w?.code
      return [
        text(en, 'warning' + label),
        String(w?.provider ?? '').slice(0, 80),
        Object.hasOwn(warningReasons, reason) ? text(en, 'warning' + reason) : text(en, 'unavailable'),
      ].join(' · ')
    }
    function fieldValue(key, value, en) {
      if (
        [
          '原生余额',
          '余额',
          '起始余额',
          '最新余额',
          '请求金额',
          '执行费（不含额外费用）',
          'Gas 用量',
          '数量参数（原始单位）',
        ].includes(key)
      )
        return displayAmount(value)
      if (key === '调用选择器' && value === '无') return text(en, 'none')
      if (key === '接收方' && value === '创建合约') return text(en, 'creationLabel')
      if (key === '合约' && value === '未命名') return text(en, 'unnamed')
      if (key === '部分数据缺失') return text(en, 'partial')
      return ['状态', '源码', '还有更多', '最近普通交易'].includes(key) ? translate(value, en) : value
    }
    function translate(label, en) {
      if (Object.hasOwn(english, label)) return text(en, 'field' + label)
      return en && typeof label === 'string'
        ? label
            .replace(/^最近 (ERC-\d+) 转账$/, 'Recent $1 transfers')
            .replace('转入', 'In')
            .replace('转出', 'Out')
            .replace('自转', 'Self')
        : label
    }
    async function request(args, signal) {
      const r = await fetch(new URL('api/evmscan/lookup', document.baseURI).pathname, {
        method: 'POST',
        redirect: 'error',
        headers: { 'Content-Type': 'application/json', 'X-EVMScan': '1' },
        body: JSON.stringify(args),
        signal,
      })
      if (!r.ok) {
        const reason = (await r.json().catch(() => null))?.reason
        if (r.status === 502 && reason === 'blocked') throw Error('blocked')
        if (r.status === 429 && ['hourly', 'etherscan'].includes(reason)) throw Error(reason)
        throw Error(String(r.status))
      }
      return r.json()
    }
    const short = (s) => s.slice(0, 8) + '…' + s.slice(-6)
    const accent = 'var(--dsw-alias-button-primary-fill, #176555)'
    const onAccent = 'var(--dsw-alias-label-primary-inverted, white)'
    const positive = 'var(--dsw-alias-state-success-primary, #15836d)'
    const divider = '1px solid var(--dsw-alias-border-l2, #8885)'
    const box = { border: divider, borderRadius: 10, padding: 14 }
    const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }
    const input = {
      ...box,
      padding: '9px 12px',
      color: 'inherit',
      background: 'transparent',
      fontSize: 14,
      minWidth: 0,
      maxWidth: '100%',
    }
    const action = { ...input, background: accent, color: onAccent, cursor: 'pointer', fontWeight: 600 }
    const maxRows = 1000
    const transferKinds = ['transfers', 'erc721', 'erc1155']
    const compactId = (id) => (id.length > 16 ? id.slice(0, 6) + '…' + id.slice(-6) : id)
    const smallButton = { ...input, fontSize: 12, padding: '5px 9px', cursor: 'pointer' }
    function Copy({ value, en, field }) {
      const [feedback, setFeedback] = useState(null)
      useEffect(() => {
        if (!feedback) return
        const timer = setTimeout(() => setFeedback(null), 1800)
        return () => clearTimeout(timer)
      }, [feedback])
      const label = text(en, 'copy')
      return h(
        'button',
        {
          type: 'button',
          style: smallButton,
          'aria-live': 'polite',
          'aria-label': field ? label + (en ? ' ' : '') + field : label + ' ' + value,
          onClick: async () => {
            try {
              await navigator.clipboard.writeText(value)
              setFeedback({ value, key: 'copied' })
            } catch {
              setFeedback({ value, key: 'copyManually' })
            }
          },
        },
        feedback?.value === value ? text(en, feedback.key) : label,
      )
    }
    function localTime(time, en) {
      if (typeof time === 'object' || !/^\d{1,11}$/.test(time) || Number(time) === 0)
        return text(en, 'unknownTime')
      const date = new Date(Number(time) * 1000)
      return h(
        'time',
        { dateTime: date.toISOString(), title: date.toISOString() },
        date.toLocaleString(en ? 'en-GB' : 'zh-CN', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          hourCycle: 'h23',
        }),
      )
    }
    function TransferList({ v, en }) {
      const [filter, setFilter] = useState('all')
      const [search, setSearch] = useState('')
      const [hide, setHide] = useState(false)
      const base = 'https://' + hosts[v.chainid]
      const target = v.target.toLowerCase()
      const nft = v.kind !== 'transfers'
      const labels = {
        all: text(en, 'all'),
        in: text(en, 'in'),
        out: text(en, 'out'),
        self: text(en, 'self'),
      }
      const zero = '0x' + '0'.repeat(40)
      const muted = { fontSize: 12, opacity: 0.76 }
      const q = search.trim().toLowerCase()
      const items = v.details.map((t, i) => {
        const from = t.from.toLowerCase(),
          to = t.to.toLowerCase()
        const dir = from === to ? 'self' : to === target ? 'in' : 'out'
        const other = dir === 'in' ? t.from : t.to
        const promo =
          /(?:https?:|www\.|t\.me\/|\b(?:visit|claim|airdrop)\b|[a-z0-9-]+\.[a-z]{2,}\b|领取|空投)/i.test(
            t.symbol,
          )
        return { t, i, dir, other, promo }
      })
      const flagged = items.filter((x) => x.promo).length
      const visible = items.filter(
        ({ t, dir, promo }) =>
          (filter === 'all' || dir === filter) &&
          (!hide || !promo) &&
          (!q ||
            (q.startsWith('#')
              ? t.tokenId?.startsWith(q.slice(1))
              : [t.symbol, t.contract, t.tokenId, t.hash, t.from, t.to].some((x) =>
                  x?.toLowerCase().includes(q),
                ))),
      )
      if (!items.length) return h('p', { role: 'status' }, text(en, 'noTransfersFoundCheckTheAddress'))
      const link = (path, text, title) =>
        h(
          'a',
          {
            href: base + path,
            target: '_blank',
            rel: 'noopener noreferrer',
            title,
            style: { textUnderlineOffset: 3 },
          },
          text,
        )
      function field(label, value, path) {
        return h(
          'div',
          { style: { ...row, gap: 8 } },
          h('span', { style: { ...muted, minWidth: '5em' } }, label),
          h(
            'code',
            { style: { flex: '1 1 160px', minWidth: 0, overflowWrap: 'anywhere', userSelect: 'all' } },
            path ? link(path, value, value) : value,
          ),
          h(Copy, { value, en, field: label }),
        )
      }
      return h(
        'div',
        { style: { marginTop: 14 } },
        h(
          'div',
          { style: { ...row, gap: 6 } },
          ...Object.entries(labels).map(([key, label]) => {
            const count = items.filter((x) => key === 'all' || key === x.dir).length
            if (!count) return null
            return h(
              'button',
              {
                key,
                type: 'button',
                'aria-pressed': filter === key,
                onClick: () => setFilter(key),
                style: {
                  ...smallButton,
                  ...(filter === key ? { background: accent, color: onAccent, borderColor: accent } : {}),
                  fontSize: 13,
                  padding: '6px 11px',
                },
              },
              label + ' ' + count,
            )
          }),
          h('input', {
            type: 'search',
            value: search,
            style: {
              ...input,
              fontSize: 13,
              padding: '7px 11px',
              flex: '1 1 195px',
              maxWidth: 320,
              marginLeft: 'auto',
            },
            placeholder: nft ? text(en, 'nameIdAddressOrHash') : text(en, 'tokenAddressOrHash'),
            'aria-label': text(en, 'searchTransfers'),
            onChange: (e) => setSearch(e.target.value),
          }),
        ),
        h(
          'div',
          { style: { ...row, justifyContent: 'space-between', margin: '9px 0', fontSize: 12 } },
          h(
            'span',
            { role: 'status', style: { opacity: 0.78 } },
            text(en, 'showingShownOfTheLatestTotal')
              .replace('%shown', visible.length)
              .replace('%total', items.length),
          ),
          flagged > 0 &&
            h(
              'label',
              { style: { ...row, gap: 5, cursor: 'pointer' } },
              h('input', { type: 'checkbox', checked: hide, onChange: (e) => setHide(e.target.checked) }),
              text(en, 'hidePossiblePromotions') + ' (' + flagged + ')',
            ),
        ),
        visible.length === 0 &&
          h(
            'div',
            { style: { ...row, padding: '16px 0' } },
            text(en, 'noMatchingTransfers'),
            h(
              'button',
              {
                type: 'button',
                style: smallButton,
                onClick: () => {
                  setSearch('')
                  setFilter('all')
                  setHide(false)
                },
              },
              text(en, 'resetFilters'),
            ),
          ),
        ...visible.map(({ t, i, dir, other, promo }) => {
          const mint = nft && t.from.toLowerCase() === zero,
            burn = nft && t.to.toLowerCase() === zero
          const flow = mint ? text(en, 'mint') : burn ? text(en, 'burn') : labels[dir]
          const peer =
            mint || burn ? text(en, 'zeroAddress') : dir === 'self' ? text(en, 'sameAddress') : short(other)
          const tone =
            dir === 'in'
              ? positive
              : dir === 'out'
                ? 'var(--dsw-alias-state-warn-primary, #d97735)'
                : 'var(--dsw-alias-brand-text, #8175d9)'
          const stamp = localTime(t.timeStamp, en)
          const symbol = promo ? text(en, 'possiblePromotion') : t.symbol.trim() || text(en, 'unnamedAsset')
          const amount = displayAmount(t.amount ?? t.raw + text(en, 'raw'))
          return h(
            'details',
            { key: t.hash + ':' + i, style: { borderTop: divider } },
            h(
              'summary',
              {
                style: {
                  ...row,
                  flexWrap: 'nowrap',
                  cursor: 'pointer',
                  padding: '13px 0',
                  gap: 10,
                  listStyle: 'none',
                },
              },
              h(
                'span',
                {
                  style: {
                    display: 'grid',
                    justifyItems: 'center',
                    alignContent: 'center',
                    gap: 1,
                    background: 'color-mix(in srgb, ' + tone + ' 10%, transparent)',
                    borderRadius: 10,
                    minWidth: 52,
                    padding: '5px 2px',
                    fontSize: 12,
                    fontWeight: 600,
                  },
                },
                h(
                  'svg',
                  {
                    'aria-hidden': true,
                    width: 19,
                    height: 19,
                    viewBox: '0 0 24 24',
                    fill: 'none',
                    stroke: tone,
                    strokeWidth: 2.3,
                    strokeLinecap: 'round',
                    strokeLinejoin: 'round',
                  },
                  h('path', {
                    d:
                      dir === 'in'
                        ? 'M18 6 6 18M6 7v11h11'
                        : dir === 'out'
                          ? 'M6 18 18 6M7 6h11v11'
                          : 'M5 8h14l-4-4M19 16H5l4 4',
                  }),
                ),
                flow,
              ),
              h(
                'span',
                { style: { ...row, flex: 1, minWidth: 0, justifyContent: 'space-between', gap: 5 } },
                h(
                  'span',
                  { style: { display: 'grid', minWidth: 0, gap: 3 } },
                  h(
                    'span',
                    { style: { ...row, gap: 7, fontSize: 15 } },
                    h('bdi', { style: { fontWeight: 650 } }, symbol),
                    nft &&
                      h('code', { style: { fontSize: 13 }, title: t.tokenId }, '#' + compactId(t.tokenId)),
                    v.kind !== 'erc721' &&
                      h(
                        'strong',
                        { style: { fontVariantNumeric: 'tabular-nums' } },
                        (nft ? '× ' : '') + amount,
                      ),
                  ),
                  h(
                    'span',
                    { style: muted },
                    text(en, 'contract'),
                    h('code', { title: t.contract }, short(t.contract)),
                  ),
                ),
                h(
                  'span',
                  {
                    style: {
                      display: 'grid',
                      gap: 3,
                      marginLeft: 'auto',
                      justifyItems: 'end',
                      fontVariantNumeric: 'tabular-nums',
                    },
                  },
                  h(
                    'span',
                    { title: other },
                    dir === 'self' ? '' : dir === 'in' ? text(en, 'from') : text(en, 'to'),
                    peer,
                  ),
                  h('span', { style: muted }, stamp),
                ),
              ),
              h(
                'span',
                { style: { fontSize: 12, opacity: 0.78, whiteSpace: 'nowrap' } },
                text(en, 'details'),
              ),
            ),
            h(
              'div',
              {
                style: {
                  display: 'grid',
                  gap: 9,
                  background: 'var(--dsw-alias-bg-layer-2, #8881)',
                  borderRadius: 9,
                  padding: 12,
                  marginBottom: 12,
                },
              },
              promo &&
                h('span', null, text(en, 'potentialPromotionInTokenSymbolVerify'), h('bdi', null, t.symbol)),
              nft && field('Token ID', t.tokenId),
              field(text(en, 'contractLabel'), t.contract, '/address/' + t.contract),
              field(text(en, 'senderLabel'), t.from, '/address/' + t.from),
              field(text(en, 'recipientLabel'), t.to, '/address/' + t.to),
              field(text(en, 'txHash'), t.hash, '/tx/' + t.hash),
              link('/tx/' + t.hash, text(en, 'viewTransactionInExplorer'), t.hash),
            ),
          )
        }),
      )
    }

    function Chart({ v, en }) {
      if (!Array.isArray(v.details) || v.details.length > maxRows) return null
      const addr = (x) => typeof x === 'string' && /^0x[0-9a-f]{40}$/i.test(x)
      if (v.kind === 'trend' && v.details.length !== 5) return null
      if (
        !v.details.every(
          (d) =>
            d &&
            (v.kind === 'trend'
              ? typeof d.wei === 'string' &&
                /^\d{1,80}$/.test(d.wei) &&
                typeof d.block === 'string' &&
                typeof d.balance === 'string'
              : v.kind === 'holdings'
                ? addr(d.contract) &&
                  [d.symbol, d.name, d.amount ?? d.raw].every((x) => typeof x === 'string')
                : addr(d.from) &&
                  (d.to === null || addr(d.to)) &&
                  typeof d.hash === 'string' &&
                  /^0x[0-9a-f]{64}$/i.test(d.hash) &&
                  typeof d.attemptedValue === 'string'),
        )
      )
        return null
      if (!v.details.length) return h('small', { role: 'status' }, text(en, 'noRecordsFound'))
      if (v.kind === 'trend') {
        const data = v.details.map((d) => BigInt(d.wei))
        const low = data.reduce((a, b) => (a < b ? a : b)),
          high = data.reduce((a, b) => (a > b ? a : b))
        const points = data.map((x, i) => [
          10 + i * 110,
          high === low ? 60 : 110 - Number(((x - low) * 100n) / (high - low)),
        ])
        return h(
          'figure',
          { style: box },
          h('figcaption', null, text(en, 'nativeBalanceByBlock')),
          h(
            'svg',
            { viewBox: '0 0 460 120', style: { width: '100%', maxHeight: 180 }, 'aria-hidden': true },
            h('polyline', { points: points.join(' '), stroke: positive, strokeWidth: 3, fill: 'none' }),
            ...points.map(([cx, cy], i) => h('circle', { key: i, cx, cy, r: 4, fill: positive })),
          ),
          ...v.details.map((d) =>
            h(
              'div',
              { key: d.block, style: { ...row, justifyContent: 'space-between' } },
              '#' + d.block,
              h('code', null, displayAmount(d.balance)),
            ),
          ),
        )
      }
      if (v.kind === 'holdings')
        return h(
          'div',
          { style: box },
          ...v.details.map((d, i) =>
            h(
              'div',
              { key: i, style: { ...row, padding: 7 } },
              h('b', null, d.symbol),
              d.name,
              h(
                'a',
                {
                  href: 'https://' + hosts[v.chainid] + '/address/' + d.contract,
                  title: d.contract,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                },
                short(d.contract),
              ),
              h(Copy, { value: d.contract, en }),
              displayAmount(d.amount ?? d.raw + text(en, 'raw')),
            ),
          ),
        )
      return h(
        'div',
        { style: box },
        h('strong', null, text(en, 'activitySenderRecipient')),
        ...v.details.map((t, i) => {
          const node = (addr) =>
            !addr
              ? text(en, 'creation')
              : addr.toLowerCase() === v.target.toLowerCase()
                ? h('b', { style: { color: positive } }, text(en, 'thisAddress'))
                : h(
                    'a',
                    {
                      href: 'https://' + hosts[v.chainid] + '/address/' + addr,
                      title: addr,
                      target: '_blank',
                      rel: 'noopener noreferrer',
                    },
                    short(addr),
                  )
          return h(
            'div',
            { key: i, style: { ...row, borderTop: divider, padding: '10px 0' } },
            h('small', { style: { opacity: 0.75 } }, localTime(t.timeStamp, en)),
            node(t.from),
            '→',
            node(t.to),
            h(
              'span',
              { style: { marginLeft: 'auto' } },
              displayAmount(t.attemptedValue),
              t.failed ? ' ×' : '',
            ),
            h(
              'a',
              {
                href: 'https://' + hosts[v.chainid] + '/tx/' + t.hash,
                target: '_blank',
                rel: 'noopener noreferrer',
                title: t.hash,
                'aria-label': t.hash,
              },
              '↗',
            ),
            h(Copy, { value: t.hash, en }),
          )
        }),
      )
    }
    function networkIcon(id, src = badges[id]?.[1]) {
      return (
        src &&
        h('img', {
          src,
          alt: '',
          width: 24,
          height: 24,
          style: { flexShrink: 0, borderRadius: '50%', background: 'white' },
        })
      )
    }
    const hints = {
      transfers: ['同质化代币 · 如 USDT、USDC，按数量记录', 'Fungible tokens · amount, e.g. USDT or USDC'],
      erc721: ['独立 NFT · 每件有唯一编号', 'Unique NFT · one token ID per item'],
      erc1155: [
        '多种资产 · 按编号和数量记录，可批量转移',
        'Multiple assets · IDs and quantities, including batches',
      ],
    }
    const common = ['1', '56', '137', '8453', '42161', '10', '43114']
    const testCommon = ['11155111', '97', '80002', '84532', '421614', '11155420']
    const aliases = {
      1: 'eth 以太坊',
      56: 'bsc 币安 智能链',
      137: 'matic',
      42161: 'arb',
      10: 'op',
      43114: 'avax',
      97: 'bsc 币安',
      11155111: 'ethereum eth 以太坊',
    }
    const messages = {
      keyUnavailable: ['Etherscan 凭据暂不可用', 'Etherscan credential unavailable'],
      none: ['无', 'None'],
      creationLabel: ['创建合约', 'Contract creation'],
      unnamed: ['未命名', 'Unnamed'],
      partial: ['部分数据暂不可用，请稍后重试。', 'Some data is unavailable. Try again later.'],
      all: ['全部', 'All'],
      in: ['转入', 'In'],
      out: ['转出', 'Out'],
      self: ['自转', 'Self'],
      noTransfersFoundCheckTheAddress: [
        '该网络上没有查到转账记录。请核对地址和网络。',
        'No transfers found. Check the address and network.',
      ],
      nameIdAddressOrHash: ['搜索名称、编号、地址或哈希', 'Name, ID, address or hash'],
      tokenAddressOrHash: ['搜索币种、地址或哈希', 'Token, address or hash'],
      searchTransfers: ['搜索转账记录', 'Search transfers'],
      hidePossiblePromotions: ['隐藏疑似推广', 'Hide possible promotions'],
      noMatchingTransfers: ['没有符合条件的记录', 'No matching transfers'],
      resetFilters: ['清除筛选', 'Reset filters'],
      mint: ['铸造', 'Mint'],
      burn: ['销毁', 'Burn'],
      zeroAddress: ['零地址', 'Zero address'],
      sameAddress: ['同一地址', 'Same address'],
      possiblePromotion: ['疑似推广', 'Possible promotion'],
      unnamedAsset: ['未命名资产', 'Unnamed asset'],
      raw: [' 原始单位', ' raw'],
      contract: ['合约 ', 'Contract '],
      from: ['来自 ', 'From '],
      to: ['发往 ', 'To '],
      details: ['详情', 'Details'],
      potentialPromotionInTokenSymbolVerify: [
        '链上符号含疑似推广内容，请核对合约。',
        'Potential promotion in token symbol. Verify the contract. ',
      ],
      contractLabel: ['合约', 'Contract'],
      senderLabel: ['发送方', 'From'],
      recipientLabel: ['接收方', 'To'],
      txHash: ['交易哈希', 'Tx hash'],
      viewTransactionInExplorer: ['在区块浏览器中查看交易 ↗', 'View transaction in explorer ↗'],
      followDsh: ['跟随 DSH', 'Follow DSH'],
      customErc20: ['自定义 ERC-20', 'Custom ERC-20'],
      testnetNative: [' · 测试网原生币', ' · Testnet native'],
      native: [' · 原生币', ' · Native'],
      testToken: [' · 测试币', ' · Test token'],
      requestMethodNotSupported: ['请求方式不支持。', 'Request method not supported.'],
      requestTooLargeCheckYourInput: ['请求内容过长，请检查输入。', 'Request too large. Check your input.'],
      unsupportedRequestFormatCheckYourPlugin: [
        '请求格式不支持，请检查插件版本。',
        'Unsupported request format. Check your plugin version.',
      ],
      checkTheAddressTransactionHashOr: [
        '请检查地址、交易哈希或查询参数。',
        'Check the address, transaction hash or parameters.',
      ],
      blockscoutDeniedAccessAndPresetBalances: [
        'Blockscout 拒绝访问，预设代币也未能查询。请打开区块浏览器。',
        'Blockscout denied access and preset balances are unavailable. Open the explorer.',
      ],
      providerUnavailableTryAgainLater: [
        '数据源暂不可用，请稍后重试。',
        'Provider unavailable. Try again later.',
      ],
      etherscanHourlyQuotaReachedTryAgain: [
        'Etherscan 本小时额度已用完，请稍后重试。',
        'Etherscan hourly quota reached. Try again later.',
      ],
      etherscanRateLimitReachedTryAgain: [
        'Etherscan 限流，请稍后重试。',
        'Etherscan rate limit reached. Try again later.',
      ],
      rateLimitReachedTryAgainLater: ['请求过于频繁，请稍后重试。', 'Rate limit reached. Try again later.'],
      requestTimedOutTryAgain: ['查询超时，请重试。', 'Request timed out. Try again.'],
      queryUnavailableOnThisNetwork: ['当前网络不支持此查询。', 'Query unavailable on this network.'],
      transactionNotFoundCheckTheNetwork: [
        '未找到交易，请核对网络和哈希。',
        'Transaction not found. Check the network and hash.',
      ],
      unsave: ['取消收藏', 'Unsave'],
      remove: ['删除', 'Remove'],
      language: ['界面语言', 'Language'],
      publicTransactionHash: ['公开交易哈希', 'Public transaction hash'],
      publicAddress0X: ['公开地址 · 0x…', 'Public address · 0x…'],
      addresses: ['地址簿', 'Addresses'],
      favorites: ['我的收藏', 'Favorites'],
      storedLocally: ['仅保存在本机', 'Stored locally'],
      labelOptional: ['备注（可选）', 'Label (optional)'],
      addressLabel: ['地址备注', 'Address label'],
      saveLabel: ['保存备注', 'Save label'],
      saveAddress: ['收藏地址', 'Save address'],
      enterAPublicAddressToSave: ['输入完整公开地址后可收藏。', 'Enter a public address to save it.'],
      rememberLast10Addresses: ['记录最近 10 个地址', 'Remember last 10 addresses'],
      clearHistory: ['清空记录', 'Clear history'],
      turningThisOffClearsHistoryAnd: [
        '关闭后清空记录，保留收藏。',
        'Turning this off clears history and keeps favorites.',
      ],
      queryType: ['查询类型', 'Query type'],
      mainnet: ['主网', 'Mainnet'],
      testnet: ['测试网', 'Testnet'],
      networkAliasOrChainId: ['搜索网络名称、简称或 Chain ID', 'Network, alias or chain ID'],
      searchNetworks: ['搜索网络', 'Search networks'],
      less: ['收起', 'Less'],
      noMatchInThisGroup: ['当前分组无匹配网络', 'No match in this group'],
      select24Networks: ['选择 2–4 条链', 'Select 2–4 networks'],
      selected: ['已选', 'Selected'],
      unpin: ['取消置顶', 'Unpin'],
      pinNetwork: ['置顶网络', 'Pin network'],
      coin: ['币种', 'Coin'],
      chooseCoin: ['选择币种', 'Choose coin'],
      resetToNative: ['恢复默认原生币', 'Reset to native'],
      setDefault: ['设为默认', 'Set default'],
      erc20Contract: ['ERC-20 合约地址', 'ERC-20 contract'],
      testnetRpc: ['测试网 RPC · ', 'Testnet RPC · '],
      onlyPresetTokensOnThisNetwork: [
        '仅查询本网络的预设代币。',
        'Only preset tokens on this network are checked.',
      ],
      holdingsFallback: [
        '首页受限时仅查询预设代币。',
        'If the first page is blocked, only preset tokens are checked.',
      ],
      neverEnterPrivateKeys: ['请勿输入私钥', 'Never enter private keys'],
      cancel: ['取消', 'Cancel'],
      explore: ['查询 →', 'Explore →'],
      queryDetails: ['查询说明', 'Query details'],
      readOnly: ['只读查询', 'Read only'],
      queriesSendAddressesOrTransactionHashes: [
        '地址或交易哈希会发送至 Etherscan、Blockscout 或公共 RPC。同名代币请核对合约地址。',
        'Queries send addresses or transaction hashes to Etherscan, Blockscout or a public RPC. Verify the contract address when tokens share a symbol.',
      ],
      localStorageUnavailableChangesAreTemporary: [
        '本地存储不可用，本次更改未持久保存。',
        'Local storage unavailable. Changes are temporary.',
      ],
      networkListUnavailableCheckTheDsh: [
        '未能加载网络目录，请检查 DSH 连接。',
        'Network list unavailable. Check the DSH connection.',
      ],
      retry: ['重试', 'Retry'],
      loading: ['加载中', 'Loading'],
      querying: ['正在查询…', 'Querying…'],
      rowLimit: [
        '已显示 1,000 条记录，请在区块浏览器查看其余记录。',
        'Showing 1,000 records. Open the explorer for more.',
      ],
      loadMore: ['加载更多', 'Load more'],
      loadingMore: ['正在加载…', 'Loading…'],
      loadMoreFailed: ['加载更多失败，请重试。', 'Could not load more. Try again.'],
      loadingNetworks: ['正在加载网络…', 'Loading networks…'],
      queryFailedCheckInputAndProvider: [
        '查询失败，请核对输入和数据源。',
        'Query failed. Check input and provider availability.',
      ],
      setEvmscanEtherscanKeyInThe: [
        '可在 DSH 环境中配置 EVMSCAN_ETHERSCAN_KEY。',
        'Set EVMSCAN_ETHERSCAN_KEY in the DSH environment for a separate quota.',
      ],
      openExplorer: ['打开区块浏览器 ↗', 'Open explorer ↗'],
      unavailable: ['暂不可用', 'unavailable'],
      copy: ['复制', 'Copy'],
      copied: ['已复制', 'Copied'],
      copyManually: ['请手动复制', 'Copy manually'],
      unknownTime: ['时间未知', 'Unknown time'],
      noRecordsFound: ['未查到记录。', 'No records found.'],
      nativeBalanceByBlock: ['原生余额 · 按区块采样', 'Native balance by block'],
      activitySenderRecipient: ['交易关系 · 发送方 → 接收方', 'Activity · sender → recipient'],
      creation: ['创建合约', 'Creation'],
      thisAddress: ['当前地址', 'This address'],
      dshEvmscanLoading: ['DSH EVMScan · 正在查询…', 'DSH EVMScan · Loading…'],
      dshEvmscanNoData: ['DSH EVMScan · 暂无数据', 'DSH EVMScan · No data'],
      eoaEip7702Delegation: ['EOA · EIP-7702 委托', 'EOA · EIP-7702 delegation'],
      noBytecode: ['无字节码', 'No bytecode'],
      contractCode: ['合约代码', 'Contract code'],
      delegate: ['委托目标 ', 'Delegate '],
      presetBalancesOnlyIncludingZerosOther: [
        ' · 仅查询预设代币，含零余额。未检查其他代币。',
        ' · Preset balances only, including zeros. Other tokens are not checked.',
      ],
      previewOmittedOpenDetailsForAll: [
        '预览过长，请展开详情查看全部记录。',
        'Preview omitted. Open details for all records.',
      ],
      firstPage: ['多页结果 · 首页时间 · ', 'Multiple pages · First page · '],
      cached: ['缓存 · ', 'Cached · '],
      fetched: ['查询于 · ', 'Fetched · '],
      resultDetails: [' · 查询详情', ' · Details'],
      showingShownOfTheLatestTotal: [
        '最近 %total 条，显示 %shown 条 · 本地时间',
        'Showing %shown of the latest %total · Local time',
      ],
    }
    for (const [id, pair] of Object.entries(warningReasons)) messages['warning' + id] = pair
    for (const [zh, en] of Object.entries(english)) messages['field' + zh] = [zh, en]
    for (const [id, pair] of Object.entries(modes)) messages['mode' + id] = pair
    for (const [id, pair] of Object.entries(hints)) messages['hint' + id] = pair
    function dictionary(index) {
      return Object.fromEntries(Object.entries(messages).map(([key, pair]) => [key, pair[index]]))
    }
    function text(en, key) {
      if (preference === 'auto' && translateHost && /^(zh|en)(-|$)/i.test(locale.getSnapshot().active))
        return translateHost(key)
      return messages[key][+en]
    }
    const languageKey = 'dsh-evmscan.language'
    let locale,
      preference = 'auto',
      translateHost
    const listeners = new Set()
    const notify = () => listeners.forEach((update) => update())
    function subscribe(update) {
      listeners.add(update)
      const stop = locale?.subscribe?.(update)
      return () => {
        listeners.delete(update)
        stop?.()
      }
    }
    function selectLanguage(value) {
      preference = value
      try {
        if (value === 'auto') window.localStorage?.removeItem(languageKey)
        else window.localStorage?.setItem(languageKey, value)
      } catch {
        // Keep the preference in memory for this session.
      }
      notify()
    }
    function languageSnapshot() {
      if (preference !== 'auto') return preference
      const lang = locale?.getSnapshot?.()?.active || globalThis.navigator?.language || 'zh'
      return /^zh(?:[-_]|$)/i.test(lang) ? 'auto-zh' : 'auto-en'
    }
    function useLanguage() {
      return useSyncExternalStore(subscribe, languageSnapshot, languageSnapshot)
    }
    const prefsKey = 'dsh-evmscan.preferences'
    const publicAddress = (v) => typeof v === 'string' && /^0x[\da-f]{40}$/i.test(v)
    function readPrefs() {
      let p
      try {
        p = JSON.parse(window.localStorage.getItem(prefsKey))
      } catch {}
      return {
        favorites: Array.isArray(p?.favorites)
          ? p.favorites.filter(
              (f) => publicAddress(f?.address) && typeof f.note === 'string' && f.note.length <= 40,
            )
          : [],
        history: p?.history === true,
        recent:
          p?.history === true && Array.isArray(p.recent) ? p.recent.filter(publicAddress).slice(0, 10) : [],
        pins: Array.isArray(p?.pins)
          ? p.pins.filter((n) => typeof n === 'string' && Object.hasOwn(hosts, n))
          : [],
        defaults: Object.fromEntries(
          Object.entries(p?.defaults ?? {}).filter(
            ([n, symbol]) =>
              Object.hasOwn(hosts, n) && typeof symbol === 'string' && /^[A-Z0-9]+$/.test(symbol),
          ),
        ),
      }
    }
    function More({ v, show, en }) {
      const [status, setStatus] = useState('')
      const controller = useRef(null)
      useEffect(() => () => controller.current?.abort(), [v])
      const { kind, target, chainid, data } = v
      const key = kind === 'address' ? 'recentTransactions' : kind === 'holdings' ? 'holdings' : 'transfers'
      const current = data?.[key]
      if (!Array.isArray(current?.items)) return null
      const { nextCursor, pagination } = current
      if (current.items.length >= maxRows && current.more)
        return h('small', { role: 'status' }, text(en, 'rowLimit'))
      if (!nextCursor && !pagination?.nextPage) return null
      async function load() {
        const params = nextCursor
          ? { cursor: nextCursor }
          : { page: pagination.nextPage, limit: pagination.limit }
        controller.current = new AbortController()
        const { signal } = controller.current
        setStatus('loading')
        try {
          const next = await request({ kind, target, chainid, ...params }, signal)
          const part = next.data?.[key]
          if (
            next.kind !== kind ||
            next.chainid !== chainid ||
            next.target !== target ||
            !Array.isArray(part?.items) ||
            part.status === 'unavailable' ||
            (nextCursor && part.scope !== 'page')
          )
            throw Error('invalid page')
          const pages = v.pages ?? [v]
          if (
            nextCursor &&
            part.nextCursor &&
            pages.some((p) => p.data.holdings.nextCursor === part.nextCursor)
          )
            throw Error('repeated cursor')
          // A transaction can emit identical transfers. Only reconcile events with a log index.
          function identity(row) {
            if (kind === 'address') return row.hash.toLowerCase()
            if (kind === 'holdings') return row.contract.toLowerCase()
            if (row.logIndex != null)
              return [row.hash, row.logIndex, row.tokenId, row.raw].join('/').toLowerCase()
          }
          const seen = new Set(current.items.map(identity))
          seen.delete(undefined)
          const fresh = part.items.filter((row) => !seen.has(identity(row)))
          if (nextCursor && !fresh.length && part.nextCursor) throw Error('empty page')
          const items = current.items.concat(fresh).slice(0, maxRows)
          const merged = { ...part, items, ...(kind === 'address' ? { count: items.length } : {}) }
          // Match the exact result so a late response can never overwrite a new query.
          const result = { ...v, pages: [...pages, next], data: { ...data, [key]: merged } }
          show((old) => old.map((x) => (x === v ? result : x)))
          setStatus('')
        } catch {
          if (!signal.aborted) setStatus('error')
        }
      }
      return h(
        'div',
        { style: row },
        h(
          'button',
          { type: 'button', style: smallButton, disabled: status === 'loading', onClick: load },
          text(en, status === 'loading' ? 'loadingMore' : 'loadMore'),
        ),
        status === 'error' && h('small', { role: 'alert' }, text(en, 'loadMoreFailed')),
      )
    }
    function Panel() {
      const language = useLanguage()
      const en = language.endsWith('en')
      const [catalog, setCatalog] = useState(null),
        [kind, setKind] = useState('balance'),
        [id, setId] = useState('1')
      const [target, setTarget] = useState(''),
        [token, setToken] = useState(''),
        [ids, setIds] = useState(['1', '56', '137'])
      const [results, show] = useState([]),
        [busy, pending] = useState(false),
        [error, warn] = useState(false),
        [progress, setProgress] = useState(null)
      const [testnet, setTestnet] = useState(false),
        [search, setSearch] = useState(''),
        [expanded, expand] = useState(false),
        [menu, openMenu] = useState(false),
        [choice, setCoin] = useState(null),
        [coinOpen, openCoins] = useState(false)
      const [languageOpen, openLanguage] = useState(false)
      const [prefs, setPrefs] = useState(readPrefs)
      const [bookOpen, openBook] = useState(false)
      const [note, setNote] = useState('')
      const [storageError, storageFailed] = useState(false)
      const [reload, setReload] = useState(0)
      const modeButton = useRef(null)
      const trigger = useRef(null)
      const bookTrigger = useRef(null)
      const targetInput = useRef(null)
      const suppressBookOpen = useRef(false)
      function save(changes) {
        const current = storageError ? prefs : readPrefs()
        const next = { ...current, ...(typeof changes === 'function' ? changes(current) : changes) }
        if (!next.history) next.recent = []
        setPrefs(next)
        try {
          window.localStorage.setItem(prefsKey, JSON.stringify(next))
          storageFailed(false)
        } catch {
          storageFailed(true)
        }
      }
      const same = (a, b) => a.toLowerCase() === b.toLowerCase()
      const favorite = prefs.favorites.find((f) => same(f.address, target))
      function editTarget(address) {
        setTarget(address)
        setNote(prefs.favorites.find((f) => same(f.address, address))?.note ?? '')
        show([])
      }
      useEffect(() => {
        function refresh(e) {
          if (e.key === prefsKey || e.key === null) setPrefs(readPrefs())
        }
        window.addEventListener('storage', refresh)
        return () => window.removeEventListener('storage', refresh)
      }, [])
      function defaultCoin(n) {
        const key = prefs.defaults[n]
        return Object.hasOwn(catalog?.coins?.[n] ?? {}, key) ? key : 'native'
      }
      const selectedLanguage = language.startsWith('auto-') ? 'auto' : language
      const labels = { auto: text(en, 'followDsh'), en: 'English', zh: '中文' }
      const active = useRef(null)
      useEffect(() => {
        const controller = new AbortController()
        request({ kind: 'networks' }, controller.signal)
          .then((data) => {
            if (controller.signal.aborted) return
            setCatalog(data)
          })
          .catch(() => {
            if (!controller.signal.aborted) warn(true)
          })
        return () => {
          controller.abort()
          active.current?.abort()
        }
      }, [reload])
      const networks = catalog?.networks ?? {}
      const holdingsIds = catalog?.holdings ?? catalog?.scouts
      const pick = kind === 'holdings' ? holdingsIds : kind === 'trend' ? catalog?.rpc : null
      const compare = kind === 'compare'
      const list = Object.keys(networks).filter(
        (n) => networks[n][0].endsWith('Testnet') === testnet && (!pick || pick.includes(n)),
      )
      const query = search.trim().toLowerCase()
      const selected = compare ? ids : [id]
      const pins = prefs.pins.filter((n) => list.includes(n))
      const popular = [...new Set([...pins, ...(testnet ? testCommon : common)])]
      const visible = query
        ? list.filter((n) =>
            /^\d+$/.test(query)
              ? n === query
              : (networks[n][0] + ' ' + (aliases[n] ?? '')).toLowerCase().includes(query),
          )
        : expanded
          ? [...new Set([...pins, ...list])]
          : [...new Set([...popular, ...selected])].filter((n) => list.includes(n))
      const coin = choice ?? defaultCoin(id)
      const presets = catalog?.coins?.[id] ?? {}
      const endpoint = catalog?.testTokenRpc?.[id]
      const options = [
        'native',
        ...Object.keys(presets),
        ...(endpoint || catalog?.rpc.includes(id) ? ['custom'] : []),
      ]
      function coinLabel(key) {
        if (key === 'custom') return text(en, 'customErc20')
        if (key === 'native')
          return (networks[id]?.[2] ?? '') + (testnet ? text(en, 'testnetNative') : text(en, 'native'))
        return key + (testnet ? text(en, 'testToken') : id === '56' && key !== 'WBNB' ? ' · Binance-Peg' : '')
      }
      function coinIcon(key) {
        if (key === 'custom')
          return h(
            'svg',
            {
              width: 24,
              height: 24,
              viewBox: '0 0 24 24',
              fill: 'none',
              stroke: 'currentColor',
              strokeWidth: 1.7,
              'aria-hidden': true,
            },
            h('circle', { cx: 12, cy: 12, r: 10 }),
            h('path', { d: 'M6 12h12M12 6v12' }),
          )
        const symbol = key === 'native' ? networks[id]?.[2] : key
        const base = { WETH: 'ETH', WBNB: 'BNB', tBNB: 'BNB', TXDC: 'XDC', USDT0: 'USDT' }[symbol] ?? symbol
        const icon = networkIcon(id, tokenIcons[base])
        return key === 'WETH' || key === 'WBNB'
          ? h(
              'span',
              { style: { position: 'relative', display: 'inline-flex' } },
              icon,
              h(
                'small',
                {
                  style: {
                    position: 'absolute',
                    right: -3,
                    bottom: -3,
                    fontSize: 9,
                    fontWeight: 700,
                    background: accent,
                    color: onAccent,
                    borderRadius: 5,
                    padding: '0 2px',
                  },
                },
                'W',
              ),
            )
          : icon
      }
      const valid = selected.every((n) => list.includes(n)) && (!compare || ids.length >= 2)
      function resetNetwork(nextTest, first) {
        openCoins(false)
        setSearch('')
        expand(false)
        setTestnet(nextTest)
        setId(first)
        setIds(nextTest ? testCommon.slice(0, 2) : common.slice(0, 3))
        setCoin(catalog ? defaultCoin(first) : null)
        setToken('')
        show([])
      }
      function choose(n) {
        openCoins(false)
        show([])
        if (compare) setIds(ids.includes(n) ? ids.filter((v) => v !== n) : [...ids, n])
        else {
          expand(!popular.includes(n))
          setId(n)
          setCoin(defaultCoin(n))
          setToken('')
        }
        setSearch('')
      }
      const chip = (label, pressed, fn, disabled = false, key = label) => {
        const [color] = badges[key] ?? []
        return h(
          'button',
          {
            key,
            type: 'button',
            disabled: busy || disabled,
            'aria-pressed': pressed,
            onClick: fn,
            'aria-label': label,
            style: {
              ...(pressed ? action : input),
              padding: '6px 10px',
              minHeight: 36,
              ...(color && {
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                textAlign: 'left',
                background: pressed ? accent : color + '0a',
                color: pressed ? onAccent : 'inherit',
                borderColor: pressed ? accent : color + '42',
                boxShadow: pressed ? 'inset 4px 0 ' + color : 'none',
              }),
              fontSize: 13,
              cursor: disabled ? 'default' : 'pointer',
              opacity: disabled ? 0.5 : 1,
            },
          },
          networkIcon(key),
          label,
          color && pressed && h('span', { 'aria-hidden': true, style: { marginLeft: 'auto' } }, '✓'),
        )
      }
      const retryMessages = {
        405: text(en, 'requestMethodNotSupported'),
        413: text(en, 'requestTooLargeCheckYourInput'),
        415: text(en, 'unsupportedRequestFormatCheckYourPlugin'),
        400: text(en, 'checkTheAddressTransactionHashOr'),
        blocked: text(en, 'blockscoutDeniedAccessAndPresetBalances'),
        502: text(en, 'providerUnavailableTryAgainLater'),
        hourly: text(en, 'etherscanHourlyQuotaReachedTryAgain'),
        etherscan: text(en, 'etherscanRateLimitReachedTryAgain'),
        429: text(en, 'rateLimitReachedTryAgainLater'),
        504: text(en, 'requestTimedOutTryAgain'),
        422: text(en, 'queryUnavailableOnThisNetwork'),
        404: text(en, 'transactionNotFoundCheckTheNetwork'),
      }
      async function submit(e, retryChain) {
        e.preventDefault()
        if (busy || !catalog || !valid || query) return
        const controller = new AbortController()
        active.current = controller
        pending(true)
        if (kind === 'balance') setCoin(coin)
        openBook(false)
        if (!retryChain) show([])
        warn(false)
        const chains = retryChain ? [retryChain] : compare ? ids : [id]
        const slots = []
        let next = 0
        let recorded = false
        setProgress(chains.length > 1 ? chains.length : null)
        async function runOne(index) {
          const chainid = chains[index]
          if (controller.signal.aborted) return
          const args = {
            kind: compare ? 'balance' : kind === 'balance' && coin === 'custom' ? 'token' : kind,
            target: target.trim(),
            chainid,
            ...(kind === 'balance' ? (coin === 'custom' ? { token: token.trim() } : { coin }) : {}),
          }
          let value
          try {
            value = await request(args, controller.signal)
            if (controller.signal.aborted) return
            if (!recorded && prefs.history && kind !== 'tx' && publicAddress(target)) {
              save(({ recent }) => ({
                recent: [target, ...recent.filter((a) => !same(a, target))].slice(0, 10),
              }))
              recorded = true
            }
          } catch (err) {
            if (controller.signal.aborted) return
            value = { error: true, reason: err.message, network: networks[chainid][0], chainid }
          }
          if (retryChain) show((old) => old.map((v) => (v.chainid === retryChain ? value : v)))
          else {
            slots[index] = value
            show(slots.filter(Boolean))
          }
        }
        async function worker() {
          while (!controller.signal.aborted && next < chains.length) await runOne(next++)
        }
        try {
          await Promise.all([worker(), worker()])
        } finally {
          pending(false)
          setProgress(null)
        }
      }
      function closeMenu(e) {
        if (menu && e.key === 'Escape') {
          e.stopPropagation()
          openMenu(false)
          modeButton.current?.focus()
        }
      }
      function closeBook(focusTarget = false) {
        openBook(false)
        if (focusTarget) {
          suppressBookOpen.current = true
          targetInput.current?.focus()
        } else bookTrigger.current?.focus()
      }
      function saveFavorite() {
        save(({ favorites }) => ({
          favorites: [
            { address: target, note: note.trim() },
            ...favorites.filter((f) => !same(f.address, target)),
          ],
        }))
      }
      function addressRow(address, label, saved) {
        return h(
          'div',
          { key: (saved ? 'f' : 'r') + address, style: { ...row, flexWrap: 'nowrap', minWidth: 0 } },
          h(
            'button',
            {
              type: 'button',
              title: address,
              style: { ...smallButton, flex: '1 1 200px', textAlign: 'left', overflowWrap: 'anywhere' },
              onClick: () => {
                editTarget(address)
                closeBook(true)
              },
            },
            label && h('strong', null, label + ' · '),
            h('code', null, address),
          ),
          h(
            'button',
            {
              type: 'button',
              style: { ...smallButton, flexShrink: 0 },
              onClick: () => {
                if (saved) {
                  save({ favorites: prefs.favorites.filter((f) => !same(f.address, address)) })
                  if (same(target, address)) setNote('')
                } else save({ recent: prefs.recent.filter((a) => !same(a, address)) })
              },
            },
            saved ? text(en, 'unsave') : text(en, 'remove'),
          ),
        )
      }
      const entry = (label, value, set, tx = false, ref) =>
        h('input', {
          ref,
          disabled: busy,
          style: { ...input, flex: '1 1 245px', fontFamily: 'monospace', boxSizing: 'border-box' },
          required: true,
          pattern: tx ? '0x[a-fA-F0-9]{64}' : '0x[a-fA-F0-9]{40}',
          placeholder: label,
          'aria-label': label,
          value,
          onKeyDown: (e) => {
            if (e.key === 'Escape') openBook(false)
          },
          onFocus: () => {
            if (suppressBookOpen.current) {
              suppressBookOpen.current = false
              return
            }
            if (set === editTarget && !tx && (prefs.favorites.length || prefs.recent.length)) openBook(true)
          },
          onChange: (e) => {
            set(e.target.value.trim())
            openBook(false)
            if (set !== editTarget) show([])
          },
          autoComplete: 'off',
          spellCheck: false,
        })
      return h(
        'div',
        {
          style: {
            height: '100%',
            overflow: 'auto',
            color: 'inherit',
            padding: '28px 5%',
            boxSizing: 'border-box',
          },
        },
        h(
          'div',
          {
            style: { maxWidth: 960, margin: '0 auto', display: 'grid', gap: 16, overflowWrap: 'anywhere' },
          },
          h(
            'header',
            { style: { ...row, justifyContent: 'space-between' } },
            h('h1', { style: { fontSize: 25, fontWeight: 650 } }, 'DSH EVMScan'),
            h(
              'div',
              {
                style: { position: 'relative' },
                onBlur: (e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) openLanguage(false)
                },
                onKeyDown: (e) => {
                  if (languageOpen && e.key === 'Escape') {
                    e.stopPropagation()
                    openLanguage(false)
                    trigger.current.focus()
                  }
                },
              },
              h(
                'button',
                {
                  ref: trigger,
                  style: { ...input, cursor: 'pointer' },
                  'aria-label': text(en, 'language') + ' · ' + labels[selectedLanguage],
                  'aria-expanded': languageOpen,
                  onClick: () => openLanguage(!languageOpen),
                },
                labels[selectedLanguage],
                h('span', { 'aria-hidden': true }, languageOpen ? '  ▴' : '  ▾'),
              ),
              languageOpen &&
                h(
                  'div',
                  {
                    style: {
                      position: 'absolute',
                      right: 0,
                      top: 'calc(100% + 5px)',
                      zIndex: 10,
                      ...box,
                      display: 'grid',
                      minWidth: 158,
                      padding: 4,
                      background: 'Canvas',
                      color: 'CanvasText',
                      boxShadow: '0 6px 20px #0002',
                    },
                  },
                  ...Object.entries(labels).map(([key, label]) => {
                    const checked = key === selectedLanguage
                    return h(
                      'button',
                      {
                        key,
                        'aria-pressed': checked,
                        style: {
                          ...input,
                          ...row,
                          justifyContent: 'space-between',
                          cursor: 'pointer',
                          border: 0,
                          borderRadius: 7,
                          background: checked
                            ? 'var(--dsw-alias-appearance-selected-fill, #15967e26)'
                            : 'transparent',
                        },
                        onClick: () => {
                          selectLanguage(key)
                          openLanguage(false)
                          trigger.current.focus()
                        },
                      },
                      label,
                      checked && h('span', { 'aria-hidden': true }, '✓'),
                    )
                  }),
                ),
            ),
          ),
          h(
            'form',
            { onSubmit: submit, style: { ...box, display: 'grid', minWidth: 0, gap: 12 } },
            h(
              'fieldset',
              { disabled: busy, style: { ...row, minWidth: 0, border: 0, padding: 0 } },
              h(
                'button',
                {
                  type: 'button',
                  style: {
                    ...input,
                    ...row,
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    flex: '1 1 180px',
                    fontWeight: 600,
                  },
                  ref: modeButton,
                  'aria-expanded': menu,
                  onKeyDown: closeMenu,
                  onClick: () => {
                    openCoins(false)
                    openBook(false)
                    openMenu(!menu)
                  },
                },
                text(en, 'mode' + kind),
                h('span', { 'aria-hidden': true }, menu ? '▴' : '▾'),
              ),
              entry(
                kind === 'tx' ? text(en, 'publicTransactionHash') : text(en, 'publicAddress0X'),
                target,
                editTarget,
                kind === 'tx',
                targetInput,
              ),
              kind !== 'tx' &&
                h(
                  'button',
                  {
                    ref: bookTrigger,
                    'aria-label': text(en, 'addresses'),
                    type: 'button',
                    style: { ...input, cursor: 'pointer' },
                    'aria-expanded': bookOpen,
                    onClick: () => {
                      openBook(!bookOpen)
                      openMenu(false)
                      openCoins(false)
                    },
                  },
                  favorite ? '★ ' : '☆ ',
                  text(en, 'addresses'),
                ),
            ),
            bookOpen &&
              kind !== 'tx' &&
              h(
                'fieldset',
                {
                  disabled: busy,
                  style: { ...box, display: 'grid', gap: 10, minWidth: 0, margin: 0 },
                  onKeyDown: (e) => {
                    if (e.key === 'Escape' && !e.nativeEvent.isComposing) {
                      e.stopPropagation()
                      closeBook()
                    }
                  },
                },
                h(
                  'div',
                  { style: { ...row, justifyContent: 'space-between' } },
                  h('strong', null, text(en, 'favorites')),
                  h('small', null, text(en, 'storedLocally')),
                ),
                publicAddress(target)
                  ? h(
                      'div',
                      { style: row },
                      h('input', {
                        style: { ...input, flex: '1 1 150px' },
                        maxLength: 40,
                        placeholder: text(en, 'labelOptional'),
                        'aria-label': text(en, 'addressLabel'),
                        value: note,
                        onChange: (e) => setNote(e.target.value),
                        onKeyDown: (e) => {
                          if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                            e.preventDefault()
                            saveFavorite()
                          }
                        },
                      }),
                      h(
                        'button',
                        {
                          type: 'button',
                          style: action,
                          onClick: saveFavorite,
                        },
                        favorite ? text(en, 'saveLabel') : text(en, 'saveAddress'),
                      ),
                    )
                  : h('small', null, text(en, 'enterAPublicAddressToSave')),
                ...prefs.favorites.map((f) => addressRow(f.address, f.note, true)),
                h(
                  'div',
                  { style: { ...row, justifyContent: 'space-between' } },
                  h(
                    'label',
                    { style: row },
                    h('input', {
                      type: 'checkbox',
                      checked: prefs.history,
                      onChange: (e) => save({ history: e.target.checked, recent: [] }),
                    }),
                    text(en, 'rememberLast10Addresses'),
                  ),
                  prefs.recent.length > 0 &&
                    h(
                      'button',
                      { type: 'button', style: smallButton, onClick: () => save({ recent: [] }) },
                      text(en, 'clearHistory'),
                    ),
                ),
                prefs.history && h('small', null, text(en, 'turningThisOffClearsHistoryAnd')),
                ...prefs.recent.map((a) => addressRow(a, '', false)),
              ),
            menu
              ? h(
                  'div',
                  {
                    role: 'group',
                    'aria-label': text(en, 'queryType'),
                    onKeyDown: closeMenu,
                    style: {
                      display: 'grid',
                      gap: 8,
                      gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%, 185px),1fr))',
                    },
                  },
                  ...Object.keys(modes)
                    .filter((value) =>
                      value === 'holdings'
                        ? holdingsIds?.length
                        : value === 'trend'
                          ? catalog?.rpc?.length
                          : true,
                    )
                    .map((value) =>
                      h(
                        'button',
                        {
                          type: 'button',
                          key: value,
                          disabled: busy,
                          'aria-pressed': kind === value,
                          style: {
                            ...(kind === value ? action : input),
                            cursor: 'pointer',
                            textAlign: 'left',
                            display: 'grid',
                            gap: 4,
                          },
                          onClick: () => {
                            openMenu(false)
                            if ((value === 'tx') !== (kind === 'tx')) editTarget('')
                            setKind(value)
                            const allowed =
                              value === 'holdings' ? holdingsIds : value === 'trend' ? catalog?.rpc : null
                            if (allowed && !allowed.includes(id)) resetNetwork(false, '1')
                            else {
                              setSearch('')
                              show([])
                            }
                          },
                        },
                        text(en, 'mode' + value),
                        hints[value] && h('small', null, text(en, 'hint' + value)),
                      ),
                    ),
                )
              : hints[kind]
                ? h('small', null, text(en, 'hint' + kind))
                : null,
            h(
              'div',
              { style: row },
              chip(text(en, 'mainnet'), !testnet, () => resetNetwork(false, '1')),
              chip(
                text(en, 'testnet'),
                testnet,
                () => resetNetwork(true, '11155111'),
                !!pick && !pick.includes('11155111'),
              ),
              h('input', {
                type: 'search',
                style: { ...input, flex: '1 1 180px' },
                disabled: busy,
                value: search,
                placeholder: text(en, 'networkAliasOrChainId'),
                'aria-label': text(en, 'searchNetworks'),
                onChange: (e) => setSearch(e.target.value),
                onKeyDown: (e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    if (visible.length === 1 && (!compare || ids.length < 4 || ids.includes(visible[0])))
                      choose(visible[0])
                  }
                  if (e.key === 'Escape') setSearch('')
                },
              }),
              !query && (expanded || list.some((n) => !popular.includes(n)))
                ? h(
                    'button',
                    {
                      type: 'button',
                      disabled: busy,
                      'aria-expanded': expanded,
                      style: { ...input, cursor: 'pointer' },
                      onClick: () => expand(!expanded),
                    },
                    expanded ? text(en, 'less') : text(en, 'all') + ' (' + list.length + ')',
                  )
                : null,
            ),
            h(
              'div',
              {
                key: expanded + '-' + query + '-' + testnet,
                style: {
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%, 194px),1fr))',
                  gap: 8,
                  alignContent: 'start',
                  maxHeight: expanded || query ? 'clamp(260px, 55vh, 640px)' : 'min(40vh, 350px)',
                  overflowY: 'auto',
                  padding: 3,
                },
              },
              ...visible.map((n) =>
                chip(
                  networks[n][0].replace(' Testnet', '') + ' · ' + n,
                  selected.includes(n),
                  () => choose(n),
                  compare && ids.length === 4 && !ids.includes(n),
                  n,
                ),
              ),
              query && !visible.length
                ? h('small', { role: 'status' }, text(en, 'noMatchInThisGroup'))
                : null,
            ),
            h(
              'div',
              { style: { ...row, gap: 14 } },
              h(
                'div',
                { role: 'status', style: { ...row, fontSize: 13 } },
                compare ? text(en, 'select24Networks') : text(en, 'selected'),
                ...selected
                  .filter((n) => networks[n])
                  .map((n) =>
                    h(
                      'strong',
                      {
                        key: n,
                        style: {
                          ...row,
                          display: 'inline-flex',
                          gap: 7,
                          borderRadius: 24,
                          padding: '5px 12px 5px 6px',
                          background: accent,
                          color: onAccent,
                        },
                      },
                      networkIcon(n),
                      networks[n][0],
                      h('span', { style: { opacity: 0.85 } }, '#' + n),
                    ),
                  ),
              ),
              !compare &&
                networks[id] &&
                chip(
                  prefs.pins.includes(id) ? text(en, 'unpin') : text(en, 'pinNetwork'),
                  prefs.pins.includes(id),
                  () =>
                    save({
                      pins: prefs.pins.includes(id)
                        ? prefs.pins.filter((n) => n !== id)
                        : [id, ...prefs.pins],
                    }),
                ),
              kind === 'balance' && networks[id]
                ? h(
                    'div',
                    { style: row },
                    h('span', { style: { fontSize: 13 } }, text(en, 'coin')),
                    h(
                      'button',
                      {
                        type: 'button',
                        disabled: busy || options.length === 1,
                        'aria-label': text(en, 'chooseCoin') + ' · ' + coinLabel(coin),
                        'aria-expanded': coinOpen,
                        onClick: () => {
                          openMenu(false)
                          openCoins(!coinOpen)
                        },
                        style: {
                          ...input,
                          ...row,
                          gap: 8,
                          background: 'var(--dsw-alias-appearance-selected-fill, #289d8714)',
                          borderColor: 'var(--dsw-alias-border-selected, #26988299)',
                          padding: '6px 12px',
                          fontWeight: 600,
                          cursor: options.length > 1 ? 'pointer' : 'default',
                        },
                      },
                      coinIcon(coin),
                      coinLabel(coin),
                      options.length > 1 && h('span', { 'aria-hidden': true }, coinOpen ? '▴' : '▾'),
                    ),
                    coin !== 'custom' &&
                      (coin !== 'native' || prefs.defaults[id]) &&
                      chip(
                        prefs.defaults[id] && (coin === 'native' || coin === prefs.defaults[id])
                          ? text(en, 'resetToNative')
                          : text(en, 'setDefault'),
                        coin === prefs.defaults[id],
                        () => {
                          const defaults = { ...prefs.defaults }
                          if (coin === 'native' || coin === defaults[id]) {
                            delete defaults[id]
                            setCoin('native')
                            show([])
                          } else defaults[id] = coin
                          save({ defaults })
                        },
                      ),
                  )
                : null,
            ),
            kind === 'balance' && coinOpen
              ? h(
                  'div',
                  {
                    role: 'group',
                    'aria-label': text(en, 'coin'),
                    onKeyDown: (e) => {
                      if (e.key === 'Escape') openCoins(false)
                    },
                    style: {
                      ...box,
                      display: 'grid',
                      gap: 8,
                      gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%, 175px),1fr))',
                      padding: 10,
                    },
                  },
                  ...options.map((key) =>
                    h(
                      'button',
                      {
                        type: 'button',
                        key,
                        disabled: busy,
                        'aria-label': coinLabel(key),
                        'aria-pressed': coin === key,
                        style: {
                          ...(coin === key ? action : input),
                          ...row,
                          gap: 8,
                          cursor: 'pointer',
                          textAlign: 'left',
                          padding: '8px 10px',
                        },
                        onClick: () => {
                          if (key !== coin) {
                            setCoin(key)
                            setToken('')
                            show([])
                          }
                          openCoins(false)
                        },
                      },
                      coinIcon(key),
                      coinLabel(key),
                      coin === key && h('span', { 'aria-hidden': true, style: { marginLeft: 'auto' } }, '✓'),
                    ),
                  ),
                )
              : null,
            kind === 'balance' && coin !== 'native'
              ? h(
                  'div',
                  { style: row },
                  coin === 'custom'
                    ? entry(text(en, 'erc20Contract'), token, setToken)
                    : h('code', null, presets[coin]),
                  coin !== 'custom' && h(Copy, { value: presets[coin], en }),
                  endpoint && h('small', null, text(en, 'testnetRpc') + new URL(endpoint).hostname),
                )
              : null,
            kind === 'holdings'
              ? h(
                  'small',
                  null,
                  !catalog?.scouts?.includes(id)
                    ? text(en, 'onlyPresetTokensOnThisNetwork')
                    : text(en, 'holdingsFallback'),
                )
              : null,
            h(
              'div',
              { style: { ...row, justifyContent: 'space-between' } },
              h('small', { style: { opacity: 0.8 } }, text(en, 'neverEnterPrivateKeys')),
              busy
                ? h(
                    'button',
                    { type: 'button', style: input, onClick: () => active.current?.abort() },
                    text(en, 'cancel'),
                  )
                : h(
                    'button',
                    {
                      style: action,
                      type: 'submit',
                      disabled: !valid || !!query,
                    },
                    text(en, 'explore'),
                  ),
            ),
          ),
          h(
            'details',
            { style: { fontSize: 13, lineHeight: 1.6 } },
            h('summary', { style: { cursor: 'pointer', opacity: 0.8 } }, text(en, 'queryDetails')),
            h(
              'div',
              { style: { marginTop: 6 } },
              text(en, 'readOnly'),
              catalog &&
                (catalog.keyed === null
                  ? ' · ' + text(en, 'keyUnavailable')
                  : catalog.keyed
                    ? ' · Etherscan API'
                    : ' · Etherscan Keyless'),
            ),
            text(en, 'queriesSendAddressesOrTransactionHashes'),
          ),
          storageError &&
            h('small', { role: 'alert' }, text(en, 'localStorageUnavailableChangesAreTemporary')),
          error
            ? h(
                'p',
                { role: 'alert' },
                text(en, 'networkListUnavailableCheckTheDsh'),
                h(
                  'button',
                  {
                    type: 'button',
                    style: smallButton,
                    onClick: () => {
                      warn(false)
                      setReload(reload + 1)
                    },
                  },
                  text(en, 'retry'),
                ),
              )
            : null,
          (busy || (!catalog && !error)) &&
            h(
              'div',
              { role: 'status', style: row },
              h('progress', { 'aria-label': text(en, 'loading') }),
              busy
                ? text(en, 'querying') + (progress ? ' ' + results.length + '/' + progress : '')
                : text(en, 'loadingNetworks'),
            ),
          ...results.map((v) =>
            v.error
              ? h(
                  'p',
                  { key: v.chainid, role: 'alert', style: { ...row, ...box } },
                  h('strong', null, v.network),
                  retryMessages[v.reason] ?? text(en, 'queryFailedCheckInputAndProvider'),
                  ['hourly', 'etherscan'].includes(v.reason) &&
                    !catalog.keyed &&
                    text(en, 'setEvmscanEtherscanKeyInThe'),
                  !['hourly', '400', '405', '413', '415', '422', '404'].includes(v.reason) &&
                    h(
                      'button',
                      {
                        type: 'button',
                        style: smallButton,
                        disabled: busy || !!query,
                        onClick: (e) => submit(e, v.chainid),
                      },
                      text(en, 'retry'),
                    ),
                  h(
                    'a',
                    {
                      href:
                        'https://' +
                        hosts[v.chainid] +
                        (kind === 'tx' ? '/tx/' : '/address/') +
                        encodeURIComponent(target.trim()),
                      target: '_blank',
                      rel: 'noopener noreferrer',
                    },
                    text(en, 'openExplorer'),
                  ),
                )
              : h(
                  'div',
                  { key: v.chainid, style: { display: 'grid', gap: 10 } },
                  h(Card, {
                    phase: 'result',
                    block: {
                      meta: v,
                      content: [{ type: 'text', text: JSON.stringify(v.pages ?? v, null, 2) }],
                    },
                  }),
                  v.schemaVersion === 2 && h(More, { v, show, en }),
                ),
          ),
        ),
      )
    }
    // Old conversations have display fields only. New ones derive their view from v2.
    function cardView(v) {
      if (v?.schemaVersion !== 2) return v || {}
      const { data: d, meta } = v
      if (!d || !Array.isArray(meta?.sources) || !meta.sources.every((x) => typeof x === 'string')) return {}
      const fields = {}
      const amount = (m) =>
        typeof m.amount === 'string' && typeof m.symbol === 'string' ? m.amount + ' ' + m.symbol : '—'
      const {
        nativeBalance,
        recentTransactions: recent,
        transaction: tx,
        contract,
        token,
        trend,
        holdings,
        transfers,
      } = d
      let details
      if (nativeBalance) fields.原生余额 = amount(nativeBalance)
      if (recent) {
        fields.最近普通交易 = String(recent.count ?? '未知')
        if (recent.status === 'available') details = recent.items
      }
      if (token)
        Object.assign(fields, {
          币种: token.symbol,
          代币合约: token.contract,
          余额: token.amount,
          精度: String(token.decimals),
          区块: meta.asOfBlock,
        })
      if (holdings && Array.isArray(holdings.items)) {
        details = holdings.items
        if (holdings.scope === 'presets')
          Object.assign(fields, {
            '仅预设代币（成功/总数）': details.length + '/' + holdings.total,
            区块: meta.asOfBlock,
          })
        else
          Object.assign(fields, {
            [v.pages ? '已加载持仓' : 'ERC-20 持仓（本页）']: String(details.length),
            还有更多: holdings.more ? '是' : '否',
          })
      }
      if (trend && Array.isArray(trend.samples)) {
        details = trend.samples
        Object.assign(fields, {
          起始余额: details[0]?.balance,
          最新余额: details.at(-1)?.balance,
          区块跨度: String(trend.blocks),
        })
      }
      if (transfers) details = transfers.items
      if (tx?.value) {
        const status = { success: '成功', failed: '失败', pending: '待确认', unavailable: '暂无回执' }
        Object.assign(fields, {
          状态: status[tx.status] ?? '未知',
          请求金额: amount(tx.value),
          发送方: tx.from,
          接收方: tx.to ?? '创建合约',
          区块: meta.asOfBlock ?? '—',
          调用选择器: tx.selector ?? '无',
        })
        if (tx.transferCall)
          Object.assign(fields, {
            匹配调用: 'transfer(address,uint256)',
            目标地址参数: tx.transferCall.to,
            '数量参数（原始单位）': tx.transferCall.raw,
          })
        if (tx.receipt?.fee)
          Object.assign(fields, {
            'Gas 用量': tx.receipt.gasUsed,
            '执行费（不含额外费用）': amount(tx.receipt.fee),
            日志数: String(tx.receipt.logs),
          })
      }
      if (contract)
        Object.assign(fields, {
          合约: contract.name ?? '未命名',
          源码: contract.sourceAvailable ? '可用' : '不可用',
          编译器: contract.compiler ?? '—',
          代理实现: contract.implementation ?? '—',
        })
      if (d.warnings?.length) fields.部分数据缺失 = ''
      return {
        ...v,
        source: meta.sources.join(' + '),
        fields,
        details,
        account: d.account,
        warnings: d.warnings,
      }
    }
    function Card({ phase, block }) {
      const en = useLanguage().endsWith('en')
      if (phase !== 'result') return h('span', { role: 'status' }, text(en, 'dshEvmscanLoading'))
      const v = cardView(block.meta)
      const { network, chainid, target, fields, url, kind } = v
      const raw = block.content
        ?.filter((x) => x.type === 'text')
        .map((x) => x.text)
        .join('\n')
      const tx = kind === 'tx'
      const safe =
        typeof chainid === 'string' &&
        Object.hasOwn(hosts, chainid) &&
        typeof target === 'string' &&
        (tx ? /^0x[\da-fA-F]{64}$/ : /^0x[\da-fA-F]{40}$/).test(target) &&
        url ===
          'https://' +
            hosts[chainid] +
            (tx ? '/tx/' : '/address/') +
            target +
            (kind === 'contract' ? '#code' : '')
      if (
        block.isError ||
        !safe ||
        !fields ||
        typeof fields !== 'object' ||
        typeof target !== 'string' ||
        typeof network !== 'string'
      )
        return h('pre', { style: { whiteSpace: 'pre-wrap' } }, raw || text(en, 'dshEvmscanNoData'))

      const account = ['address', 'contract'].includes(kind) ? v.account : null
      const delegate =
        account?.type === 'delegated-eoa' &&
        typeof account.delegate === 'string' &&
        /^0x[0-9a-f]{40}$/i.test(account.delegate)
          ? account.delegate
          : null
      const accountLabel = delegate
        ? text(en, 'eoaEip7702Delegation')
        : ['no-code', 'eoa'].includes(account?.type)
          ? text(en, 'noBytecode')
          : account?.type === 'contract'
            ? text(en, 'contractCode')
            : null
      const transfers =
        transferKinds.includes(kind) &&
        Array.isArray(v.details) &&
        v.details.length <= maxRows &&
        v.details.every(
          (t) =>
            t &&
            [t.from, t.to, t.contract].every((x) => typeof x === 'string' && /^0x[\da-f]{40}$/i.test(x)) &&
            typeof t.hash === 'string' &&
            /^0x[\da-f]{64}$/i.test(t.hash) &&
            typeof t.symbol === 'string' &&
            typeof t.raw === 'string' &&
            (t.amount == null || typeof t.amount === 'string') &&
            (kind === 'transfers'
              ? t.tokenId == null
              : typeof t.tokenId === 'string' && /^\d+$/.test(t.tokenId)),
        )
      const title = Object.hasOwn(modes, kind === 'token' ? 'balance' : kind)
        ? text(en, 'mode' + (kind === 'token' ? 'balance' : kind))
        : 'EVM'
      return h(
        'section',
        {
          style: {
            border: divider,
            borderRadius: 12,
            padding: 14,
            overflowWrap: 'anywhere',
            fontSize: 13,
            lineHeight: 1.6,
          },
        },
        transfers
          ? h(
              'div',
              { style: { ...row, justifyContent: 'space-between' } },
              h(
                'div',
                { style: row },
                networkIcon(chainid),
                h('strong', { style: { fontSize: 16 } }, title),
                h('span', null, network + ' #' + chainid),
              ),
              h(
                'a',
                { href: url, title: target, target: '_blank', rel: 'noopener noreferrer' },
                short(target) + ' ↗',
              ),
            )
          : h(
              'div',
              null,
              h('strong', null, 'DSH EVMScan  /  ' + network + ' (#' + chainid + ') · ' + title),
              h(
                'div',
                null,
                h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, target + ' ↗'),
                ' ',
                h(Copy, { value: target, en }),
              ),
            ),
        accountLabel &&
          h(
            'div',
            { style: { ...row, marginBlock: 8 } },
            h(
              'strong',
              { style: { border: '1px solid currentColor', borderRadius: 6, padding: '2px 7px' } },
              accountLabel,
            ),
            delegate &&
              h(
                'a',
                {
                  href: 'https://' + hosts[chainid] + '/address/' + delegate,
                  title: delegate,
                  target: '_blank',
                  rel: 'noopener noreferrer',
                },
                text(en, 'delegate') + short(delegate) + ' ↗',
              ),
            delegate && h(Copy, { value: delegate, en }),
          ),
        kind === 'holdings' &&
          (v.source === 'PublicNode' || fields['仅预设代币（成功/总数）']) &&
          h(
            'div',
            { role: 'status', style: { fontWeight: 600 } },
            v.source + text(en, 'presetBalancesOnlyIncludingZerosOther'),
          ),
        transfers
          ? h(TransferList, { v, en, key: chainid + kind + target })
          : h(
              'dl',
              { style: { display: 'grid', gridTemplateColumns: 'minmax(5em, 32%) 1fr', gap: '4px 12px' } },
              Object.entries(fields)
                .filter(
                  ([k, v]) => typeof v === 'string' && !(delegate && ['账户类型', '委托目标'].includes(k)),
                )
                .flatMap(([k, value]) => [
                  h('dt', { key: 'k' + k, style: { opacity: 0.75 } }, translate(k, en)),
                  h(
                    'dd',
                    { key: 'v' + k, style: { margin: 0, fontVariantNumeric: 'tabular-nums' } },
                    k === '部分数据缺失' && Array.isArray(v.warnings)
                      ? v.warnings.slice(0, 4).map((w, i) => h('div', { key: i }, warningText(w, en)))
                      : fieldValue(k, value, en),
                    /^0x[\da-f]{40}$/i.test(value) && h(Copy, { value, en }),
                  ),
                ]),
            ),
        ['address', 'holdings', 'trend'].includes(kind) && h(Chart, { v, en }),
        v.truncated && h('small', null, text(en, 'previewOmittedOpenDetailsForAll')),
        typeof v.meta?.fetchedAt === 'string' &&
          Number.isFinite(Date.parse(v.meta.fetchedAt)) &&
          h(
            'small',
            { style: { display: 'block', marginBlock: 6 } },
            Array.isArray(v.pages) && text(en, 'firstPage'),
            v.meta.cached ? text(en, 'cached') : text(en, 'fetched'),
            h(
              'time',
              { dateTime: v.meta.fetchedAt, title: v.meta.fetchedAt },
              new Date(v.meta.fetchedAt).toLocaleString(en ? 'en-GB' : 'zh-CN'),
            ),
            typeof v.meta.asOfBlock === 'string' && /^\d+$/.test(v.meta.asOfBlock)
              ? ' · #' + v.meta.asOfBlock
              : '',
          ),
        h(
          'details',
          null,
          h(
            'summary',
            { style: { cursor: 'pointer' } },
            (typeof v.source === 'string' ? v.source : 'Etherscan') + text(en, 'resultDetails'),
          ),
          h('pre', { style: { whiteSpace: 'pre-wrap', maxHeight: 260, overflow: 'auto' } }, raw),
        ),
      )
    }
    // Embedded Web3Icons and ethereum-lists assets. See README for attribution.
    // prettier-ignore
    const tokenIcons = {
      ETH: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjRVRIX19hKSI+PHBhdGggZmlsbD0iIzAwMCIgZD0iTTI0IDBIMHYyNGgyNHoiLz48cGF0aCBmaWxsPSIjOEZGQ0YzIiBkPSJNMTIgNHY1LjkxMmw1IDIuMjM2eiIvPjxwYXRoIGZpbGw9IiNDQUJDRjgiIGQ9Im0xMiA0LTUgOC4xNDggNS0yLjIzNnoiLz48cGF0aCBmaWxsPSIjQ0JBN0Y1IiBkPSJNMTIgMTUuOThWMjBsNS02LjkyeiIvPjxwYXRoIGZpbGw9IiM3NEEwRjMiIGQ9Ik0xMiAyMHYtNC4wMmwtNS0yLjl6Ii8+PHBhdGggZmlsbD0iI0NCQTdGNSIgZD0ibTEyIDE1LjA0OCA1LTIuOS01LTIuMjM2eiIvPjxwYXRoIGZpbGw9IiM3NEEwRjMiIGQ9Im03IDEyLjE0OCA1IDIuOVY5LjkxMnoiLz48cGF0aCBmaWxsPSIjMjAyNjk5IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGQ9Im0xMiAxNS4wNDgtNS0yLjlMMTIgNGw1IDguMTQ4em0tNC42NjgtMy4xMzYgNC41ODgtNy40NzZ2NS40MzZ6bS0uMDY4LjIwNCA0LjY1Ni0yLjA2OHY0Ljc2OHptNC44MTYtMi4wNjh2NC43NjhsNC42NTItMi43em0wLS4xNzYgNC41ODggMi4wNC00LjU4OC03LjQ3NnoiIGNsaXAtcnVsZT0iZXZlbm9kZCIvPjxwYXRoIGZpbGw9IiMyMDI2OTkiIGZpbGwtcnVsZT0iZXZlbm9kZCIgZD0ibTEyIDE1LjkxNi01LTIuODRMMTIgMjBsNS02LjkyNHptLTQuNDQtMi4zNCA0LjM2IDIuNDh2My41NnptNC41MiAyLjQ4djMuNTZsNC4zNi02LjA0eiIgY2xpcC1ydWxlPSJldmVub2RkIi8+PC9nPjxkZWZzPjxjbGlwUGF0aCBpZD0iRVRIX19hIj48cGF0aCBmaWxsPSIjZmZmIiBkPSJNMCAwaDI0djI0SDB6Ii8+PC9jbGlwUGF0aD48L2RlZnM+PC9zdmc+',
      USDT: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjVVNEVF9fYSkiPjxwYXRoIGZpbGw9IiMwMDkzOTMiIGQ9Ik0yNCAwSDB2MjRoMjR6Ii8+PHBhdGggZmlsbD0iI2ZmZiIgZmlsbC1ydWxlPSJldmVub2RkIiBkPSJNNy40ODUgNS42SDE2LjdjLjIyIDAgLjQyMi4xMTQuNTMyLjI5OGwyLjY4NSA0LjUyNmEuNTguNTggMCAwIDEtLjEuNzIybC03LjM5MSA3LjA4MmEuNjMuNjMgMCAwIDEtLjg2NCAwbC03LjM4LTcuMDczYS41OC41OCAwIDAgMS0uMDkyLS43MzZsMi44Ny00LjUzNWEuNjIuNjIgMCAwIDEgLjUyNC0uMjg0bTguMDI2IDIuMDJ2MS4yN2gtMi42MjZ2Ljg4YzEuODQ0LjA5NSAzLjIyNy40ODEgMy4yMzguOTQ0di45NjZjLS4wMS40NjMtMS4zOTQuODUtMy4yMzguOTQ0djIuMTZoLTEuNzQzdi0yLjE2Yy0xLjg0NC0uMDk0LTMuMjI3LS40OC0zLjIzNy0uOTQ0di0uOTY2Yy4wMS0uNDYzIDEuMzkzLS44NSAzLjIzNy0uOTQzdi0uODhIOC41MTdWNy42MnptLTMuNDk3IDQuMzRjMS45NjcgMCAzLjYxMi0uMzI2IDQuMDE1LS43NjMtLjM0Mi0uMzctMS41NzYtLjY2MS0zLjE0NC0uNzQxdi45MjJhMTcgMTcgMCAwIDEtMS43NDMgMHYtLjkyMmMtMS41NjcuMDgtMi44MDIuMzcxLTMuMTQzLjc0MS40MDIuNDM3IDIuMDQ3Ljc2MyA0LjAxNS43NjMiIGNsaXAtcnVsZT0iZXZlbm9kZCIvPjwvZz48ZGVmcz48Y2xpcFBhdGggaWQ9IlVTRFRfX2EiPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0wIDBoMjR2MjRIMHoiLz48L2NsaXBQYXRoPjwvZGVmcz48L3N2Zz4=',
      USDC: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjVVNEQ19fYSkiPjxwYXRoIGZpbGw9IiMwQjUzQkYiIGQ9Ik0yNCAwSDB2MjRoMjR6Ii8+PHBhdGggZmlsbD0iI2ZmZiIgZmlsbC1ydWxlPSJldmVub2RkIiBkPSJNMTIgMjBjNC40MzUgMCA4LTMuNTY1IDgtOHMtMy41NjUtOC04LTgtOCAzLjU2NS04IDggMy41NjUgOCA4IDhtMi4yLTYuNzM1YzAtMS4xNjUtLjctMS41NjUtMi4xLTEuNzMtMS0uMTM1LTEuMi0uNC0xLjItLjg3IDAtLjQ2NS4zMzUtLjc2NSAxLS43NjUuNiAwIC45MzUuMiAxLjEuNy4wMzUuMS4xMzUuMTY1LjIzNS4xNjVoLjUzYy4xMzUgMCAuMjM1LS4xLjIzNS0uMjN2LS4wMzZjLS4xMzUtLjczNC0uNzM1LTEuNDM0LTEuNS0xLjV2LS43MzRjMC0uMTM1LS4xLS4yMzUtLjI2NS0uMjY1aC0uNDRjLS4xMzUgMC0uMjYuMS0uMjk1LjI2NVY5Yy0xIC4xMzUtMS42NjUuOS0xLjY2NSAxLjczNSAwIDEuMS42NjUgMS41MyAyLjA2NSAxLjcuOTM1LjE2NSAxLjIzNS4zNjUgMS4yMzUuOSAwIC41My0uNDcuOS0xLjEuOS0uODcgMC0xLjE3LS4zNy0xLjI3LS44Ny0uMDMtLjEzLS4xMy0uMi0uMjMtLjJoLS41N2MtLjEzIDAtLjIzLjEtLjIzLjIzNXYuMDM1Yy4xMy44My42NjUgMS40IDEuNzY1IDEuNTY1di43NGMwIC4xMzUuMS4yMjQuMjY1LjI2aC40OGMuMTMgMCAuMjItLjA5LjI1NS0uMjZWMTVjMS0uMTY1IDEuNy0uODM1IDEuNy0xLjczNW0tNS41NjYgMi40OWMuNDgzLjQ0MyAxLjA1Ljc4NiAxLjY2NiAxLjAxLjEuMDcuMi4yLjIuM3YuNDdjMCAuMDY0IDAgLjEtLjAzNS4xMy0uMDMuMTM0LS4xNjUuMi0uMy4xMzRhNiA2IDAgMCAxIDAtMTEuNDM1Yy4wMzUtLjAzLjEtLjAzLjEzNS0uMDMuMTM1LjAzLjIuMTMuMi4yNjV2LjQ2NWMwIC4xNy0uMDY1LjI3LS4yLjMzNWE0LjkzIDQuOTMgMCAwIDAtMi45NjUgMi45NjUgNC45NjUgNC45NjUgMCAwIDAgMS4yOTkgNS4zOTFNMTMuNTM1IDYuNWMuMDMtLjEzNS4xNjUtLjIuMy0uMTM1YTYuMDUgNi4wNSAwIDAgMSAzLjkgMy45MzVjMSAzLjE2NS0uNzM1IDYuNTM1LTMuOSA3LjUzNS0uMDM1LjAzLS4xLjAzLS4xMzUuMDMtLjEzNS0uMDMtLjItLjEzLS4yLS4yNjV2LS40NjVjMC0uMTcuMDY1LS4yNy4yLS4zMzVhNC45MyA0LjkzIDAgMCAwIDIuOTY1LTIuOTY1IDQuOTY3IDQuOTY3IDAgMCAwLTIuOTY1LTYuNGMtLjEtLjA3LS4yLS4yLS4yLS4zMzV2LS40NjVjMC0uMDcgMC0uMS4wMzUtLjEzNSIgY2xpcC1ydWxlPSJldmVub2RkIi8+PC9nPjxkZWZzPjxjbGlwUGF0aCBpZD0iVVNEQ19fYSI+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTAgMGgyNHYyNEgweiIvPjwvY2xpcFBhdGg+PC9kZWZzPjwvc3ZnPg==',
      DAI: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjREFJX19hKSI+PHBhdGggZmlsbD0iI0ZEQzEzNCIgZD0iTTI0IDBIMHYyNGgyNHoiLz48cGF0aCBmaWxsPSIjZmZmIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik0xMS43MTEgNC43NzRINS41NDhWOS40Mkg0djIuMDY1aDEuNTQ4djEuMDMySDR2Mi4wNjVoMS41NDh2NC42NDVoNi4xNjNhNy4yNjUgNy4yNjUgMCAwIDAgNi43ODItNC42NDVIMjB2LTIuMDY1aC0xLjA1M2E3IDcgMCAwIDAgMC0xLjAzMkgyMFY5LjQxOWgtMS41MDdhNy4yNyA3LjI3IDAgMCAwLTYuNzgyLTQuNjQ1bTUuMTYxIDcuNzQyYTUgNSAwIDAgMCAwLTEuMDMyaC05LjI2djEuMDMyaDkuMjY2em0tOS4yNiAyLjA2NXYyLjU4aDMuOTg1YzEuOTYyIDAgMy42OC0xLjAzNyA0LjU5NC0yLjU4em0wLTUuMTYyaDguNTg0YTUuMzMgNS4zMyAwIDAgMC00LjU5My0yLjU4aC0zLjk5eiIgY2xpcC1ydWxlPSJldmVub2RkIi8+PC9nPjxkZWZzPjxjbGlwUGF0aCBpZD0iREFJX19hIj48cGF0aCBmaWxsPSIjZmZmIiBkPSJNMCAwaDI0djI0SDB6Ii8+PC9jbGlwUGF0aD48L2RlZnM+PC9zdmc+',
      WBTC: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48cGF0aCBmaWxsPSIjMDAwIiBkPSJNMjQgMEgwdjI0aDI0eiIvPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Im0xNy4wNDcgNy4zNzctLjQ0LjQzOGE2LjE4IDYuMTggMCAwIDEgMCA4LjM2MmwuNDQuNDM3YTYuOCA2LjggMCAwIDAgMC05LjI0N3ptLTkuMjQuMDM4YTYuMjM2IDYuMjM2IDAgMCAxIDguMzkzIDBsLjQ0LS40MzhhNi44NjQgNi44NjQgMCAwIDAtOS4yODMgMHptLS40MSA4Ljc2N2E2LjE4IDYuMTggMCAwIDEgMC04LjM1OWwtLjQ0LS40MzdhNi44IDYuOCAwIDAgMCAwIDkuMjQ4em04Ljc5OS40MDRhNi4yMzYgNi4yMzYgMCAwIDEtOC4zOTQgMGwtLjQzOS40MzdhNi44NjQgNi44NjQgMCAwIDAgOS4yODIgMHpNMTMuMjUgMTAuNzVjMCAuNTY1LS41Ljc1MS0xIC43NTFoLS43NXYtMS41aDFjLjM4MyAwIC43NS4yOC43NS43NW0uNDQgMi41M2MwIC42MTUtLjY5LjcyLTEuMTkuNzJoLTF2LTEuNWgxYy40NDcgMCAxLjE5LjE4MSAxLjE5Ljc4bTEuMDgzLTIuNzRjLS4wODgtLjkxMy0uNzc0LTEuNDQ2LTEuNzczLTEuNTM5di0xLjVoLTF2MS40OTJjLS4yMDQgMC0uMjkgMC0uNDk3LjAwOHYtMS41aC0xLjAwNHYxLjVIOXYxaC41NjFjLjE5IDAgLjQ0IDAgLjQ0LjM5N3YzLjM0N2MwIC4wMDYgMCAuMjU2LS4yOS4yNTZoLS41NTdMOSAxNWgxLjV2MS41aDFsLS4wMDUtMS41SDEydjEuNWgxVjE1YzEuMzA2LS4wOCAyLjEwNS0uMzUgMi4yMTktMS41NjkuMDkxLS45OC0uMzcxLTEuNDE4LTEuMTEtMS41OTQuNDQ5LS4yMjguNzMxLS42MjkuNjY0LTEuMjk3Ii8+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTExLjk5OSA0LjY1MUM3LjkyNyA0LjY1MyA0LjYyOSA3Ljk0NCA0LjYzIDEyczMuMzA1IDcuMzQyIDcuMzc2IDcuMzRjNC4wNjktLjAwMyA3LjM2Ni0zLjI4OCA3LjM2Ny03LjM0MkMxOS4zNyA3Ljk0MyAxNi4wNyA0LjY1MyAxMiA0LjY1MW0wIDE1LjMxOWMtNC40MTkgMC04LTMuNTctNy45OTktNy45NzJzMy41ODMtNy45NyA4LjAwMS03Ljk2OVMyMCA3LjU5NyAyMCAxMmMtLjAwNSA0LjQtMy41ODUgNy45NjYtOC4wMDEgNy45NyIvPjwvc3ZnPg==',
      BNB: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjQk5CX19hKSI+PHBhdGggZmlsbD0iIzAwMCIgZD0iTTI0IDBIMHYyNGgyNHoiLz48cGF0aCBmaWxsPSIjRjBCOTBCIiBkPSJNNy40NTQgNi40NDkgMTIgNGw0LjU0NyAyLjQ0OS0xLjY2Ny45MDdMMTIgNS44MDkgOS4xMjUgNy4zNTZ6bTkuMDkzIDMuMDkzLTEuNjY3LS45MDZMMTIgMTAuMTgyIDkuMTI1IDguNjM2bC0xLjY3MS45MDZ2MS44MWwyLjg3IDEuNTQ2djMuMDg5bDEuNjc2LjkwNiAxLjY3Mi0uOTA2di0zLjA5bDIuODc1LTEuNTQ2em0wIDQuOTAzVjEyLjYzbC0xLjY2Ny45MDd2MS44MDl6bTEuMTkuNjQtMi44NzYgMS41NDJ2MS44MTNsNC41NDctMi40NTN2LTQuODk4bC0xLjY3Mi45MDJ6bS0xLjY3Mi03LjA5IDEuNjY3LjkwN3YxLjgxbDEuNjc2LS45MDNWNy45OTZsLTEuNjcyLS45MDdMMTYuMDY1IDh6bS01Ljc0IDkuMjl2MS44MDhMMTIgMjBsMS42NzItLjkwN1YxNy4yOWwtMS42NzIuOS0xLjY3MS0uOTA3ek03LjQ1MyAxNC40NGwxLjY2Ny45MDd2LTEuODFsLTEuNjY3LS45MDZ2MS44MTN6bTIuODctNi40NDRMMTIgOC45MDJsMS42NzItLjkwNkwxMiA3LjA4OSAxMC4zMyA4em0tNC4wNi45MDYgMS42NzEtLjkwNi0xLjY2Ni0uOTA3TDQuNTkzIDh2MS44MTNsMS42NzEuOTAzVjguOTAybTAgMy4wOS0xLjY3MS0uOTAzdjQuODk4bDQuNTQ2IDIuNDUzdi0xLjgxOEw2LjI3IDE1LjA4di0zLjA5M3oiLz48L2c+PGRlZnM+PGNsaXBQYXRoIGlkPSJCTkJfX2EiPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0wIDBoMjR2MjRIMHoiLz48L2NsaXBQYXRoPjwvZGVmcz48L3N2Zz4=',
      POL: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjUE9MX19hKSI+PHBhdGggZmlsbD0idXJsKCNQT0xfX2IpIiBkPSJNMjQgMEgwdjI0aDI0eiIvPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik03LjkyNSA5LjI1NGExIDEgMCAwIDEgMS4wMDcgMGwyLjMgMS4zNzUgMS41NjMuODk0IDIuMzA2IDEuMzc0Yy4yOTIuMTc4LjY3OC4xNzggMS4wMDIgMGwxLjgzMS0xLjA3M2MuMjk2LS4xNzkuNjU0LS41MDguNjU0LS44NjZWOC44NGMwLS4zNTctLjMzLS42ODctLjY1OS0uODY2TDE2LjEzMiA2LjkzYTEgMSAwIDAgMC0xLjAwMyAwbC0xLjgwMiAxLjA0NGMtLjI5Mi4xOC0uMzg2LjUwOS0uMzg2Ljg2NnYxLjM3bC0xLjQxMi0uOTIzVjcuOTFjMC0uMzU4LS4wOTQtLjY4Ny4yMzYtLjg2NkwxNS4xIDUuMDc2YTEgMSAwIDAgMSAxLjAwMiAwbDMuMzkzIDEuOTY3YS45Ny45NyAwIDAgMSAuNTA0Ljg3djMuOTcyYS45OC45OCAwIDAgMS0uNTA0Ljg2NmwtMy4zOTMgMS45NjdhMSAxIDAgMCAxLTEuMDAyIDBsLTIuMzA2LTEuMzQxLTEuNTYyLS45MjctMi4zMDYtMS4zNDJhMSAxIDAgMCAwLTEuMDAyIDBsLTEuNzk4IDEuMDQ1Yy0uMjk2LjE3OS0uNzE1LjUwOC0uNzE1Ljg2NnYyLjExOGMwIC4zNTcuMzkuNjg3LjcxNS44NjZsMS43OTggMS4wNzNjLjI5Ni4xNzguNjgyLjE3OCAxLjAwNyAwbDEuNzk3LTEuMDQ1Yy4yOTctLjE3OS44LS41MDguOC0uODY2di0xLjM3bDEuNDEyLjkyM3YxLjM3NGMwIC4zNTgtLjMyLjY4Ny0uNjQ1Ljg2Nkw4Ljg5NCAxOC45MmEuOTguOTggMCAwIDEtMS4wMDIgMGwtMy4zOTMtMS45NjdBMS4wNCAxLjA0IDAgMCAxIDQgMTYuMDkyVjEyLjEyYzAtLjM1Ny4xNzktLjY4Ny41MDQtLjg2NnoiLz48L2c+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJQT0xfX2IiIHgxPSI0IiB4Mj0iMTguMDA2IiB5MT0iNC45NDIiIHkyPSIyMC44MTciIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIj48c3RvcCBzdG9wLWNvbG9yPSIjOEYzNEMyIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjNzQ0MkRCIi8+PC9saW5lYXJHcmFkaWVudD48Y2xpcFBhdGggaWQ9IlBPTF9fYSI+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTAgMGgyNHYyNEgweiIvPjwvY2xpcFBhdGg+PC9kZWZzPjwvc3ZnPg==',
      AVAX: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjQVZBWF9fYSkiPjxwYXRoIGZpbGw9IiNFODQxNDIiIGQ9Ik0yNCAwSDB2MjRoMjR6Ii8+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTguMDE1IDE5aC0yLjY5Yy0uNTY1IDAtLjg0NSAwLTEuMDE1LS4xMDVhLjY3LjY3IDAgMCAxLS4zMS0uNTNjLS4wMS0uMi4xMy0uNDQuNDEtLjkyNUwxMS4wNSA1LjljLjI4NS0uNDkuNDMtLjczNS42MS0uODI1LjE5LS4xLjQyNS0uMS42MiAwIC4xOC4wOS4zMi4zMzUuNi44MjVsMS4zNyAyLjM1LjAwNS4wMXEuMzM4LjUwMi41MyAxLjA3NWMuMDc1LjMuMDc1LjYyNSAwIC45My0uMTI2LjM4NC0uMzA0Ljc1LS41MyAxLjA4NWwtMy40OSA2LjA4LS4wMS4wMmE0LjQgNC40IDAgMCAxLS42OCAxIDIuMSAyLjEgMCAwIDEtLjgyNS40NzVDOC45NjUgMTkgOC42NSAxOSA4LjAxNSAxOW02Ljc5NSAwaDMuODVjLjU3NSAwIC44NiAwIDEuMDMtLjExLjE4NS0uMTIuMy0uMzE1LjMxLS41My4wMS0uMTk1LS4xMjYtLjQyNS0uMzk1LS44OGwtLjAzLS4wNS0xLjkzLTMuMjUtLjAyLS4wNGMtLjI3LS40NS0uNDEtLjY4LS41ODUtLjc3YS42Ny42NyAwIDAgMC0uNjE1IDBjLS4xOC4wOS0uMzIuMzMtLjYuODFsLTEuOTMgMy4yNTV2LjAxYy0uMjg1LjQ4LS40MjUuNzItLjQxNS45MTUuMDEuMjE1LjEyNS40MTUuMzEuNTM1LjE2NS4xMDUuNDUuMTA1IDEuMDIuMTA1Ii8+PC9nPjxkZWZzPjxjbGlwUGF0aCBpZD0iQVZBWF9fYSI+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTAgMGgyNHYyNEgweiIvPjwvY2xpcFBhdGg+PC9kZWZzPjwvc3ZnPg==',
      MNT: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjTU5UX19hKSI+PHBhdGggZmlsbD0iIzAwMCIgZD0iTTI0IDBIMHYyNGgyNHoiLz48cGF0aCBmaWxsPSIjZmZmIiBkPSJtMTIuODI1IDYuNzQuNDEtMi42NDVBOCA4IDAgMCAwIDEyIDRoLS4wMDV2NS40SDEyYy4yMyAwIC40NS4wMy42Ny4wODVsLjctMi42M2MtLjE4LS4wNS0uMzYtLjA4NS0uNTQ1LS4xMTVNMTAuNyA5Ljc1IDkuMzUgNy40MzVjLS4xNS4wOS0uMzEuMTktLjQ1NS4zbC0xLjYwNS0yLjJjLjMzNS0uMjUuNjk1LS40NyAxLjA2NS0uNjZMOS41OCA3LjI2Yy4yNS0uMTI1LjUtLjIzNS43NjUtLjMybC0uODMtMi41NWE4IDggMCAwIDEgMS4yMi0uMjlsLjQzIDIuNjlxLS4yNy4wMzktLjU0LjExNWwuNyAyLjU4NWMtLjIyLjA1NS0uNDMuMTQ1LS42MjUuMjZNNC44NjUgOC4zNzVsMi40MyAxLjIzNWMtLjEyNS4yNS0uMjM1LjUtLjMyLjc2NWwtMi41OS0uODRxLjE5NS0uNTk5LjQ4LTEuMTZtMTEuNy45NzVMMTQuMjUgMTAuN3EuMTcxLjI5MS4yNi42MmwyLjU4NS0uN3EuMDc2LjI3LjExNS41NGwyLjY5LS40MjVhOCA4IDAgMCAwLS4yOTUtMS4yMjVsLTIuNTUuODM1Yy0uMDgtLjI2NS0uMTktLjUyLS4zMTUtLjc3bDIuMzgtMS4yMjVjLS4xOS0uMzctLjQxLS43My0uNjU1LTEuMDY1bC0yLjIgMS42MDVjLjExLjE1LjIxLjMuMy40Nk0xNC40NiA0LjM4NWMuNC4xMy43OS4yOSAxLjE2LjQ4TDE0LjM4NSA3LjI5YTUgNSAwIDAgMC0uNzYtLjMxNXptLjE5NSAzLTEuMzYgMi4zNmMuMi4xMTUuMzguMjUuNTQuNDE1bDMuODEtMy44MjVhOCA4IDAgMCAwLS45NS0uODE1TDE1LjEyIDcuNjlxLS4yMjUtLjE2NS0uNDY1LS4zem0tNC45MSAzLjMyLTIuMzYtMS4zNmMuMDk1LS4xNi4yLS4zMTUuMzA1LS40NjVMNS41MiA3LjMwNWMuMjUtLjM0LjUyLS42Ni44MTUtLjk1bDMuODI1IDMuODFxLS4yNDEuMjQtLjQxNS41NG0tMi44OS0uMDc1IDIuNjMuN3EtLjA4NC4zMjQtLjA4NS42N0g0YzAtLjQxNS4wMy0uODM1LjEtMS4yNGwyLjY0LjQxYy4wMy0uMTguMDctLjM2NS4xMTUtLjU0bTkuODUgMy43NiAyLjQzIDEuMjM1Yy4xOS0uMzc1LjM1LS43NjUuNDgtMS4xNmwtMi41OS0uODRhNS40IDUuNCAwIDAgMS0uMzIuNzY1bS0zLjQtLjE0IDEuMzQgMi4zMTVxLjI0MS0uMTM1LjQ2LS4zbDEuNjA1IDIuMmMtLjMzNS4yNS0uNjk1LjQ3LTEuMDY1LjY2TDE0LjQyIDE2Ljc0Yy0uMjUuMTI1LS41LjIzNS0uNzcuMzJsLjgzNSAyLjU1Yy0uNC4xMjUtLjgxLjIyNS0xLjIyNS4yOWwtLjQyNS0yLjY5cS4yNy0uMDM5LjU0LS4xMTVsLS43LTIuNTg1cS4zMzEtLjA4OS42MjUtLjI2em0tNS44Ny40TDkuNzUgMTMuM2MtLjExNS0uMTktLjItLjQtLjI2LS42MmwtMi41ODUuN3EtLjA3Ni0uMjctLjExNS0uNTRsLTIuNjkuNDI1cS4wOTkuNjI0LjI5NSAxLjIyNWwyLjU1LS44MzVxLjEyOC4zOTYuMzE1Ljc3TDQuODggMTUuNjVjLjE5LjM3LjQxLjczLjY1NSAxLjA2NWwyLjItMS42MDVjLS4xMS0uMTUtLjIxLS4zLS4zLS40Nm0yLjEwNSA0Ljk2NWMtLjQtLjEzLS43OS0uMjktMS4xNi0uNDhsMS4yMy0yLjQyNXEuMzc1LjE4OC43NjUuMzE1em0tLjE5NS0zIDEuMzYtMi4zNmEyLjYgMi42IDAgMCAxLS41NC0uNDFsLTMuODEgMy44MjVjLjI5NS4yOS42MTUuNTY1Ljk1LjgxbDEuNTc1LTIuMTY1cS4yMjUuMTU4LjQ2NS4zbTQuOTEtMy4zMiAyLjM1NSAxLjM2cS0uMTM1LjI0Ni0uMy40N2wyLjE2NSAxLjU3cS0uMzY3LjUxMS0uODEuOTU1bC0zLjgyNS0zLjgxNXEuMjQxLS4yNC40MTUtLjU0bS0yLjkyNSAxLjIyLS43IDIuNjNjLjE4LjA1LjM2LjA4NS41NDUuMTE1bC0uNDEgMi42NDVjLjQwNS4wNjUuODIuMDk1IDEuMjM1LjA5NWguMDA1di01LjRIMTJxLS4zMzktLjAwMS0uNjctLjA4NW0zLjE4NS0xLjg0NXEuMDg0LS4zMjQuMDg1LS42N0gyMGMwIC40MTUtLjAzLjgzNS0uMSAxLjI0bC0yLjY0LS40MWMtLjAzLjE4LS4wNy4zNjUtLjExNS41NHoiLz48L2c+PGRlZnM+PGNsaXBQYXRoIGlkPSJNTlRfX2EiPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0wIDBoMjR2MjRIMHoiLz48L2NsaXBQYXRoPjwvZGVmcz48L3N2Zz4=',
      FRAX: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjRlJBWF9fYSkiPjxwYXRoIGZpbGw9IiMwMDAiIGQ9Ik0yNCAwSDB2MjRoMjR6Ii8+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTYuMTYgMTUuNzM5Yy0uMjA4LjIyNC0uNTc2LjYyNC0uOTk3IDEuMDY2QTUzIDUzIDAgMCAwIDQgMTguMDQ4Yy42NC42NCAxLjI5IDEuMjc1IDEuOTQ3IDEuODkzbC4wNjkuMDU5IDEuMDA4LTEuMDY3IDEuMTEtMS4xNzNhNi45MyA2LjkzIDAgMCAwIDcuNjguMDMybC4wMzEuMDM3cTEuMTA0IDEuMDggMi4yMjQgMi4xNDRjLjAyMi4wMDYgMS45MzYtMi4wMjEgMS45MzEtMi4wNDIgMC0uMDExLTEuMzE3LTEuMjg2LTIuMTIzLTIuMDU0bC0uMDc0LS4wOGE2LjkzIDYuOTMgMCAwIDAtLjAxMS03LjYwNWwuOTk3LTEuMDYxcS41NzMtLjU4NiAxLjExNS0xLjJjLS4wMTYtLjA0My0xLjk3OS0xLjkyLTIuMDA1LTEuOTItLjAxNiAwLS41MTIuNTEyLTEuMDk5IDEuMTMtLjQ0OC40OC0uODM3Ljg4Ni0xLjAwMyAxLjA1NmE2LjkzIDYuOTMgMCAwIDAtNy40OTMtLjA2NGwtLjA3LS4wNzQtLjk2LS45MjgtLjI2Ni0uMjUxLS43MTUtLjY5M0w2LjEwMSA0bC0uOTQ5IDEuMDEzYTM2IDM2IDAgMCAwLS45NiAxLjAzYy0uMDA1LjAxLjQ2NC40OCAxLjA0NSAxLjA0bDEuMDQgMS4wMDJhNi45MyA2LjkzIDAgMCAwLS4xMTcgNy42NTRNMTYuMjY3IDEyYTQuMjY3IDQuMjY3IDAgMSAxLTguNTM0IDAgNC4yNjcgNC4yNjcgMCAwIDEgOC41MzQgMCIvPjwvZz48ZGVmcz48Y2xpcFBhdGggaWQ9IkZSQVhfX2EiPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0wIDBoMjR2MjRIMHoiLz48L2NsaXBQYXRoPjwvZGVmcz48L3N2Zz4=',
      CELO: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjQ0VMT19fYSkiPjxwYXRoIGZpbGw9IiMwMDAiIGQ9Ik0yNCAwSDB2MjRoMjR6Ii8+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTQgNGgxNnY1LjcxNGgtMi43NjZhNS43MTQgNS43MTQgMCAxIDAgMCA0LjU3MkgyMFYyMEg0eiIvPjwvZz48ZGVmcz48Y2xpcFBhdGggaWQ9IkNFTE9fX2EiPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0wIDBoMjR2MjRIMHoiLz48L2NsaXBQYXRoPjwvZGVmcz48L3N2Zz4=',
      SEI: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjU0VJX19hKSI+PHBhdGggZmlsbD0idXJsKCNTRUlfX2IpIiBkPSJNMjQgMEgwdjI0aDI0eiIvPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0xOC43OTcgMTYuMmE3Ljk1IDcuOTUgMCAwIDAtLjU1LTkuMTg1Yy0uNC4xLS42NTQuMzI1LTEuMDY0LjY4LS4wMzUuMDMtLjA3NS4wNi0uMTEuMWEzLjM0IDMuMzQgMCAwIDEtMi4zMzkuOTU5Yy0uNTM1IDAtLjk1LS4xLTEuMzEtLjI3NS0uMzEtLjE2LS41MzktLjM3LS42OTQtLjUxbC0uMDM1LS4wMzVjLS4xNjUtLjE1LS4yNy0uMjM1LS40Mi0uM2ExLjkgMS45IDAgMCAwLS44LS4xM2MtLjU2OSAwLTEuMTU4LjI3LTEuNzA4LjY5LS40NS4zNDYtLjg0NS43NTktMS4xNyAxLjIyNWwtMS4yNDktLjgzYy4yOS0uNDM1LjgyLTEuMDY0IDEuNTA0LTEuNTg0YTQuNCA0LjQgMCAwIDEgMi42MjQtMWMuNTggMCAxLjAzNC4wOSAxLjQxNC4yNnMuNjM1LjQuODE1LjU2Yy4xOS4xNzUuMjguMjUuNC4zMTUuMTEuMDU1LjI4NC4xMTUuNjMuMTE1LjU5OSAwIC45MjktLjIzIDEuMzQ4LS42bC4xMy0uMTFxLjQxNi0uMzg2LjkwNS0uNjc1YTguMDEgOC4wMSAwIDAgMC0xMy4wOTMgNS4xNzNjLjQ1OC0uMTkuOTQ4LS4yODkgMS40NDQtLjI5YTMuMzIgMy4zMiAwIDAgMSAyLjE2OS43NWwuMDIuMDE0Yy4yMjUuMTYuMzguMjcuNTcuMzUuMTc1LjA3NS40LjEzNS43NS4xMzUuNTg0IDAgLjk2NC0uMjcgMS41MzgtLjcxNWwuMDM1LS4wM2MuNTUtLjQzIDEuMjk1LTEuMDA0IDIuNDMtMS4wMDQuOTM0IDAgMS44NjMuNDg1IDIuNTc4Ljk3NS42MzUuNDQgMS4yMTguOTUyIDEuNzM5IDEuNTI0bC0xLjEyNSAxYy0uMy0uMzQtLjg0NC0uODYtMS40NjktMS4yOS0uNjUtLjQ0NS0xLjI2LS43MS0xLjcyNC0uNzEtLjU5IDAtLjk3LjI3LTEuNTQ0LjcxNWwtLjAzNS4wM2MtLjU1LjQzLTEuMjk0IDEuMDA0LTIuNDI5IDEuMDA0LS41MzQgMC0uOTY0LS4xLTEuMzM0LS4yNTUtLjM1LS4xNS0uNjI1LS4zNS0uODQtLjVsLS4wMTUtLjAxYTMgMyAwIDAgMC0uNTctLjM0OSAxLjkgMS45IDAgMCAwLS43NDktLjEzNWMtLjU3NSAwLTEuMDguMjM1LTEuNDY0LjUxYTcuOTUgNy45NSAwIDAgMCAxLjc2OSA0LjI5N2MuMjY1LS4yOC41OC0uNTc0LjkyNS0uODUuNjYtLjUzNCAxLjUxOS0xLjA3MyAyLjQyMy0xLjE5OC41NzUtLjA4NSAxLjA2IDAgMS40ODQuMTguNDA1LjE4LjcyLjQ0Ljk2LjY1bC4wNTUuMDQ5Yy40OS40Mi43MS42MSAxLjExNC42MS40NjUgMCAuNzg1LS4yMTUgMS4yNS0uNTg1bC4wOS0uMDc1Yy40MjQtLjMzNSAxLjA0OS0uODQgMS45MTgtLjg0LjM4NSAwIC43NzUuMTEgMS4xMTUuMjQ1LjM1LjEzNS43LjMyNSAxLjAzLjUyLjIzLjE0LjQ2LjI5LjY2OS40NHptLS45MSAxLjJjLS4xNy0uMTItLjM1LS4yNC0uNTQtLjM1YTUgNSAwIDAgMC0uNzk5LS40MSAxLjcgMS43IDAgMCAwLS41NjUtLjE0Yy0uMzE1IDAtLjU0LjE2NS0xLjA2NC41ODQtLjQ3NS4zOC0xLjE1NC45MTUtMi4xODkuOTE1LS45OSAwLTEuNjI0LS41Ni0yLjAzOS0uOTNsLS4xMTUtLjFjLS4yMjUtLjE5NS0uNC0uMzI0LS41OC0uNGExLjE3IDEuMTcgMCAwIDAtLjY2OS0uMDhjLS41LjA3Ni0xLjEuNDEtMS42OTQuODg1LS4zLjI1LS41OC41MS0uODEuNzVhOCA4IDAgMCAwIDUuMTUzIDEuODc0IDggOCAwIDAgMCA1LjkxMS0yLjU5OSIvPjwvZz48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9IlNFSV9fYiIgeDE9IjExLjk3NiIgeDI9IjExLjk3NiIgeTE9IjQuMDA2IiB5Mj0iMTkuOTk3IiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHN0b3Agc3RvcC1jb2xvcj0iIzkwMzA1QyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI0RGM0M0MSIvPjwvbGluZWFyR3JhZGllbnQ+PGNsaXBQYXRoIGlkPSJTRUlfX2EiPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0wIDBoMjR2MjRIMHoiLz48L2NsaXBQYXRoPjwvZGVmcz48L3N2Zz4=',
      XDC: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjWERDX19hKSI+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTI0IDBIMHYyNGgyNHoiLz48cGF0aCBmaWxsPSIjQjhCNUIxIiBkPSJNMTkuOTggMTEuMjI1QzE4LjE0LjU5IDQuMjUgMi42NSA0IDExLjIyNWwxLjMxLjY3NXMtLjQyNS4yNS0xLjMxLjgzYzEuNjEgMTAuNDQgMTUuMjc1IDguOTIgMTYtLjAxNXEtLjY3LS40MTItMS4zNDUtLjgxNXptLTYuODUgMy43Mi0xLjMwNS0yLjI1LTEuMzEgMi4yNS0xLjAxLS4wNzUgMS44OTUtMy4xODUtMS43LTIuNzQgMS4wMjUtLjA5IDEuMiAyLjAzNSAxLjIxLTEuOTUuOTUuMDItMS41NyAyLjcxIDEuNzUgMy4yNC0xLjEzLjAzNXoiLz48cGF0aCBmaWxsPSIjMjU0QzgyIiBkPSJNMTkuMzI1IDEwLjhjLTIuNDk1LTkuNDUtMTMuOTEtNi45LTE0LjY5IDBsMS45NSAxLjEtMS45NSAxLjI0YzEuNyA5LjA5NSAxNC4wMiA3LjM0IDE0LjY5LS4wMi0xLjIzNS0uNzgtMS45OC0xLjI0LTEuOTgtMS4yNHMxLjY4LS45IDEuOTgtMS4wOG0tNi4xOSA0LjE2LTEuMzEtMi4yNS0xLjMzIDIuMjUtMS4wMS0uMDcgMS45LTMuMTg1LTEuNy0yLjc0NSAxLjAyNS0uMDg1IDEuMiAyLjAzNSAxLjIwNS0xLjk1Ljk1NS4wMi0xLjU3IDIuNzA1IDEuNzcgMy4yNC0xLjEzLjAzNXoiLz48L2c+PGRlZnM+PGNsaXBQYXRoIGlkPSJYRENfX2EiPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0wIDBoMjR2MjRIMHoiLz48L2NsaXBQYXRoPjwvZGVmcz48L3N2Zz4=',
    }
    const badges = {}
    // prettier-ignore
    for (const [ids, color, src] of [
      // ethereum
      ['1 11155111 560048', '#5266ce', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjZXRoZXJldW1fX2EpIj48cGF0aCBmaWxsPSIjMDAwIiBkPSJNMjQgMEgwdjI0aDI0eiIvPjxwYXRoIGZpbGw9IiM4RkZDRjMiIGQ9Ik0xMiA0djUuOTEybDUgMi4yMzd6Ii8+PHBhdGggZmlsbD0iI0NBQkNGOCIgZD0ibTEyIDQtNSA4LjE0OCA1LTIuMjM1eiIvPjxwYXRoIGZpbGw9IiNDQkE3RjUiIGQ9Ik0xMiAxNS45OFYyMGw1LTYuOTJ6Ii8+PHBhdGggZmlsbD0iIzc0QTBGMyIgZD0iTTEyIDIwdi00LjAybC01LTIuOXoiLz48cGF0aCBmaWxsPSIjQ0JBN0Y1IiBkPSJtMTIgMTUuMDQ5IDUtMi45LTUtMi4yMzZ6Ii8+PHBhdGggZmlsbD0iIzc0QTBGMyIgZD0ibTcgMTIuMTQ5IDUgMi45VjkuOTEzeiIvPjxwYXRoIGZpbGw9IiMyMDI2OTkiIGZpbGwtcnVsZT0iZXZlbm9kZCIgZD0ibTEyIDE1LjA0OC01LTIuOUwxMiA0bDUgOC4xNDh6bS00LjY3LTMuMTM2IDQuNTg4LTcuNDc1djUuNDM1em0tLjA2OC4yMDQgNC42NTYtMi4wNjh2NC43Njh6bTQuODE2LTIuMDY4djQuNzY4bDQuNjUzLTIuN3ptMC0uMTc2IDQuNTg4IDIuMDQtNC41ODgtNy40NzV6IiBjbGlwLXJ1bGU9ImV2ZW5vZGQiLz48cGF0aCBmaWxsPSIjMjAyNjk5IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGQ9Im0xMiAxNS45MTctNS0yLjg0TDEyIDIwbDUtNi45MjR6bS00LjQ0LTIuMzQxIDQuMzYgMi40OHYzLjU2em00LjUxOSAyLjQ4djMuNTZsNC4zNi02LjA0eiIgY2xpcC1ydWxlPSJldmVub2RkIi8+PC9nPjxkZWZzPjxjbGlwUGF0aCBpZD0iZXRoZXJldW1fX2EiPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0wIDBoMjR2MjRIMHoiLz48L2NsaXBQYXRoPjwvZGVmcz48L3N2Zz4='],
      // binance-smart-chain
      ['56 97', '#f3ba2f', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjYmluYW5jZS1zbWFydC1jaGFpbl9fYSkiPjxwYXRoIGZpbGw9IiNGMEI5MEIiIGQ9Ik0yNCAwSDB2MjRoMjR6Ii8+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTcuNjM1IDYuNDQ5IDEyIDRsNC4zNjQgMi40NDktMS42LjkwN0wxMiA1LjgwOSA5LjI0IDcuMzU2em04LjczIDMuMDkzLTEuNi0uOTA2TDEyIDEwLjE4MiA5LjI0IDguNjM2bC0xLjYwNS45MDZ2MS44MWwyLjc1NiAxLjU0NnYzLjA4OWwxLjYwOS45MDYgMS42MDQtLjkwNnYtMy4wOWwyLjc2LTEuNTQ2em0wIDQuOTAzVjEyLjYzbC0xLjYuOTA3djEuODA5em0xLjE0MS42NC0yLjc2IDEuNTQydjEuODEzbDQuMzY1LTIuNDUzdi00Ljg5OGwtMS42MDUuOTAyem0tMS42MDQtNy4wOSAxLjYuOTA3djEuODFsMS42MDktLjkwM1Y3Ljk5NmwtMS42MDUtLjkwN0wxNS45MDIgOHptLTUuNTExIDkuMjl2MS44MDhMMTIgMjBsMS42MDQtLjkwN1YxNy4yOWwtMS42MDQuOS0xLjYwNS0uOTA3ek03LjYzNSAxNC40NGwxLjYuOTA3di0xLjgxbC0xLjYtLjkwNnYxLjgxM3ptMi43NTYtNi40NDRMMTIgOC45MDJsMS42MDQtLjkwNkwxMiA3LjA4OSAxMC4zOTUgOHptLTMuODk4LjkwNiAxLjYwNS0uOTA2LTEuNi0uOTA3TDQuODg4IDh2MS44MTNsMS42MDUuOTAzem0wIDMuMDktMS42MDQtLjkwM3Y0Ljg5OGw0LjM2NCAyLjQ1M3YtMS44MThMNi40OTggMTUuMDh2LTMuMDkzeiIvPjwvZz48ZGVmcz48Y2xpcFBhdGggaWQ9ImJpbmFuY2Utc21hcnQtY2hhaW5fX2EiPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0wIDBoMjR2MjRIMHoiLz48L2NsaXBQYXRoPjwvZGVmcz48L3N2Zz4='],
      // polygon
      ['137 80002', '#7940db', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjcG9seWdvbl9fYSkiPjxwYXRoIGZpbGw9InVybCgjcG9seWdvbl9fYikiIGQ9Ik0yNCAwSDB2MjRoMjR6Ii8+PHBhdGggZmlsbD0iI2ZmZiIgZD0ibTE1Ljg4IDE0Ljg2IDMuNzk0LTIuMTY1YS42NC42NCAwIDAgMCAuMzI2LS41NTh2LTQuMzNhLjY0LjY0IDAgMCAwLS4zMjYtLjU1NkwxNS44OCA1LjA4NmEuNjYuNjYgMCAwIDAtLjY1IDBMMTEuNDMyIDcuMjVhLjY0LjY0IDAgMCAwLS4zMjUuNTU3djcuNzM3bC0yLjY2MiAxLjUxNy0yLjY2MS0xLjUxN3YtMy4wMzZsMi42NjEtMS41MTcgMS43NTUgMS4wMDFWOS45NThsLTEuNDMtLjgxNmEuNjYuNjYgMCAwIDAtLjY1IDBsLTMuNzk2IDIuMTY1YS42NC42NCAwIDAgMC0uMzI1LjU1N3Y0LjMzYzAgLjIyOS4xMjQuNDQyLjMyNS41NTdsMy43OTYgMi4xNjVjLjIuMTE0LjQ1LjExNC42NSAwbDMuNzk2LTIuMTY1YS42NC42NCAwIDAgMCAuMzI1LS41NTdWOC40NTVsLjA0OC0uMDI2IDIuNjEzLTEuNDkgMi42NjEgMS41MTZ2My4wMzZsLTIuNjYxIDEuNTE3LTEuNzUzLS45OTl2Mi4wMzdsMS40MjcuODE0YS42Ni42NiAwIDAgMCAuNjUxIDB6Ii8+PC9nPjxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0icG9seWdvbl9fYiIgeDE9IjMuOTQ4IiB4Mj0iMTkuMjE3IiB5MT0iMTYuNjE3IiB5Mj0iNy42NDUiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIj48c3RvcCBzdG9wLWNvbG9yPSIjQTcyNkMxIi8+PHN0b3Agb2Zmc2V0PSIuODgiIHN0b3AtY29sb3I9IiM4MDNCREYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM3QjNGRTQiLz48L2xpbmVhckdyYWRpZW50PjxjbGlwUGF0aCBpZD0icG9seWdvbl9fYSI+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTAgMGgyNHYyNEgweiIvPjwvY2xpcFBhdGg+PC9kZWZzPjwvc3ZnPg=='],
      // base
      ['8453 84532', '#0052ff', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjYmFzZV9fYSkiPjxwYXRoIGZpbGw9IiMwMEYiIGQ9Ik0yNCAwSDB2MjRoMjR6Ii8+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTQgNS41MTdjMC0uNTIgMC0uNzguMDk4LS45OGEuOTYuOTYgMCAwIDEgLjQ0LS40NEM0LjczOCA0IDQuOTk4IDQgNS41MTcgNGgxMi45NjZjLjUyIDAgLjc4IDAgLjk4LjA5OGEuOTcuOTcgMCAwIDEgLjQzOS40NGMuMDk4LjIuMDk4LjQ2LjA5OC45Nzl2MTIuOTY2YzAgLjUyIDAgLjc4LS4wOTguOThhLjk2Ljk2IDAgMCAxLS40NC40MzljLS4yLjA5OC0uNDYuMDk4LS45NzkuMDk4SDUuNTE3Yy0uNTIgMC0uNzggMC0uOTgtLjA5OGEuOTYuOTYgMCAwIDEtLjQzOS0uNDRDNCAxOS4yNjMgNCAxOS4wMDIgNCAxOC40ODR6Ii8+PC9nPjxkZWZzPjxjbGlwUGF0aCBpZD0iYmFzZV9fYSI+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTAgMGgyNHYyNEgweiIvPjwvY2xpcFBhdGg+PC9kZWZzPjwvc3ZnPg=='],
      // arbitrum-one
      ['42161 421614', '#206b9e', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjYXJiaXRydW0tb25lX19hKSI+PHBhdGggZmlsbD0iIzIxMzE0NyIgZD0iTTI0IDBIMHYyNGgyNHoiLz48cGF0aCBmaWxsPSIjZmZmIiBkPSJtMTMuMjAzIDEzLjIxNi0uNzg3IDIuMTI0YS4yNy4yNyAwIDAgMCAwIC4xODNsMS4zNTQgMy42NTUgMS41NjUtLjg5LTEuODc5LTUuMDcyYy0uMDQyLS4xMTctLjIxLS4xMTctLjI1MyAwbTEuNTc3LTMuNTczYS4xMzUuMTM1IDAgMCAwLS4yNTMgMGwtLjc4NyAyLjEyNGEuMjcuMjcgMCAwIDAgMCAuMTgzbDIuMjE3IDUuOTg1IDEuNTY1LS44OXoiLz48cGF0aCBmaWxsPSIjZmZmIiBkPSJNMTEuOTk5IDQuOTkxYS4yNC4yNCAwIDAgMSAuMTExLjAzbDUuOTY5IDMuMzkzYS4yMi4yMiAwIDAgMSAuMTEyLjE5djYuNzg3YS4yMi4yMiAwIDAgMS0uMTEyLjE5bC01Ljk2OSAzLjM5NWEuMi4yIDAgMCAxLS4xMTEuMDI5LjI0LjI0IDAgMCAxLS4xMTMtLjAzbC01Ljk2OC0zLjM5YS4yMi4yMiAwIDAgMS0uMTEyLS4xOXYtNi43OWEuMjIuMjIgMCAwIDEgLjExMi0uMTlsNS45NjktMy4zOTNhLjIzLjIzIDAgMCAxIC4xMTEtLjAzbTAtLjk5MWMtLjIxMyAwLS40MjYuMDU0LS42MTYuMTYzTDUuNDE2IDcuNTU2YTEuMjEgMS4yMSAwIDAgMC0uNjE2IDEuMDV2Ni43ODdjMCAuNDMzLjIzNC44MzQuNjE2IDEuMDVsNS45NjggMy4zOTRhMS4yNSAxLjI1IDAgMCAwIDEuMjMyIDBsNS45NjgtMy4zOTRhMS4yMSAxLjIxIDAgMCAwIC42MTYtMS4wNVY4LjYwNmExLjIxIDEuMjEgMCAwIDAtLjYxNi0xLjA1bC01Ljk3LTMuMzkzQTEuMjQgMS4yNCAwIDAgMCAxMS45OTggNCIvPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Im04LjA1MiAxNy45NDMuNTUtMS40ODIgMS4xMDUuOTA1LTEuMDM0Ljkzem0zLjQ0NS05LjgyM0g5Ljk4NGEuMjcuMjcgMCAwIDAtLjI1NC4xNzVsLTMuMjQzIDguNzU3IDEuNTY1Ljg5TDExLjYyMyA4LjNhLjEzMi4xMzIgMCAwIDAtLjEyNy0uMTc5Ii8+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTE0LjE0NCA4LjEyaC0xLjUxM2EuMjcuMjcgMCAwIDAtLjI1My4xNzVsLTMuNzA0IDEwIDEuNTY1Ljg5IDQuMDMyLTEwLjg4NmEuMTMzLjEzMyAwIDAgMC0uMTI3LS4xNzkiLz48L2c+PGRlZnM+PGNsaXBQYXRoIGlkPSJhcmJpdHJ1bS1vbmVfX2EiPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0wIDBoMjR2MjRIMHoiLz48L2NsaXBQYXRoPjwvZGVmcz48L3N2Zz4='],
      // optimism
      ['10 11155420', '#e60017', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjb3B0aW1pc21fX2EpIj48cGF0aCBmaWxsPSIjRkUwNDIwIiBkPSJNMjQgMEgwdjI0aDI0eiIvPjxwYXRoIGZpbGw9IiNmZmYiIGZpbGwtcnVsZT0iZXZlbm9kZCIgZD0iTTQuODU5IDE1LjM3OHEuODcuNjIyIDIuMjMzLjYyMiAxLjY0NyAwIDIuNjMzLS43NDUuOTg0LS43NTQgMS4zODUtMi4yNzcuMjQtLjkzMy40MTMtMS45MjMuMDU2LS4zNTMuMDU2LS41OSAwLS43NzYtLjQtMS4zMzFhMi40IDIuNCAwIDAgMC0xLjEtLjg0NVE5LjM4MSA3Ljk5OSA4LjUgOHEtMy4yMzggMC00LjAxOCAzLjA1NWEzNiAzNiAwIDAgMC0uNDIzIDEuOTIzIDQgNCAwIDAgMC0uMDU4LjZxMCAxLjE2Ni44NTkgMS44bTQuMTMzLTIuNDY3Yy0uMjIuODUxLS44MjQgMS40MDUtMS43NCAxLjQwNS0uOTA3IDAtMS4yMTYtLjYxMy0xLjA1My0xLjQwNXEuMjA2LTEuMDc4LjQxMi0xLjgyMmMuMjM2LS45MTkuNzkyLTEuNDA1IDEuNzQtMS40MDUuOTAzIDAgMS4xOTguNjA1IDEuMDQyIDEuNDA1YTI2IDI2IDAgMCAxLS40MDEgMS44MjJtMy40NjkgMy4wMWEuMjQuMjQgMCAwIDAgLjE5LjA3OGgxLjUxNGEuMzMuMzMgMCAwIDAgLjIxMi0uMDc5LjMzLjMzIDAgMCAwIC4xMjItLjIwNmwuNDc5LTIuMjRoMS41NGMuOTczIDAgMS43MzMtLjQ3MSAyLjI5LS44OTFxLjg0OC0uNjMgMS4xMjUtMS45NDMuMDY4LS4zMDkuMDY3LS41OTUgMC0uOTkyLS43NTYtMS41MlExOC40OTYgOCAxNy4yNiA4aC0yLjk2MmEuMzMuMzMgMCAwIDAtLjIxMi4wOC4zMy4zMyAwIDAgMC0uMTIyLjIwNmwtMS41MzggNy40MjhhLjI4LjI4IDAgMCAwIC4wMzQuMjA2bTUuNDEzLTUuMzA0Yy0uMTQuNjEyLS42NzMgMS4xNzItMS4zIDEuMTcyaC0xLjI4bC40NDEtMi4xMDVoMS4zMzZjLjQ1NSAwIC44MzUuMDkuODM1LjU5cTAgLjE0OC0uMDMyLjM0MyIgY2xpcC1ydWxlPSJldmVub2RkIi8+PC9nPjxkZWZzPjxjbGlwUGF0aCBpZD0ib3B0aW1pc21fX2EiPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0wIDBoMjR2MjRIMHoiLz48L2NsaXBQYXRoPjwvZGVmcz48L3N2Zz4='],
      // avalanche
      ['43114', '#d83039', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjYXZhbGFuY2hlX19hKSI+PHBhdGggZmlsbD0iI0U4NDE0MiIgZD0iTTI0IDBIMHYyNGgyNHoiLz48cGF0aCBmaWxsPSIjZmZmIiBkPSJNOC4wMTQgMTguNzJINS4zMjZjLS41NjYgMC0uODQ2IDAtMS4wMTUtLjEwMWEuNjUuNjUgMCAwIDEtLjIyLS4yMTguNi42IDAgMCAxLS4wOS0uMjljLS4wMTEtLjE5Mi4xMjktLjQyMy40MDktLjg4OWw2LjY0LTExLjA3N2MuMjg1LS40Ny40My0uNzA2LjYxLS43OTJhLjcuNyAwIDAgMSAuNjIgMGMuMTguMDg2LjMyLjMyMS42Ljc5MkwxNC4yNSA4LjRsLjAwNS4wMWMuMjI1LjMyLjQwNC42NjcuNTMgMS4wMzIuMDc1LjI4OC4wNzUuNiAwIC44OTItLjEyNy4zNjktLjMwNS43Mi0uNTMgMS4wNDJsLTMuNDkgNS44MzctLjAxLjAyYTQuMiA0LjIgMCAwIDEtLjY4Ljk1OWMtLjIzNS4yMS0uNTE3LjM2Ni0uODI1LjQ1Ni0uMjg0LjA3MS0uNi4wNzEtMS4yMzYuMDcxbTYuNzk2IDBoMy44NWMuNTc1IDAgLjg2IDAgMS4wMy0uMTA2YS42NS42NSAwIDAgMCAuMjItLjIxOC42LjYgMCAwIDAgLjA5LS4yOWMuMDEtLjE4Ny0uMTI1LS40MDgtLjM5NS0uODQ2bC0uMDMtLjA0Ny0xLjkzLTMuMTItLjAyLS4wMzhjLS4yNy0uNDMyLS40MS0uNjUzLS41ODUtLjc0YS42OS42OSAwIDAgMC0uNjE1IDBjLS4xOC4wODctLjMyLjMxOC0uNi43NzhsLTEuOTMgMy4xMjV2LjAxYy0uMjg1LjQ1OS0uNDI1LjY5LS40MTUuODc4YS42LjYgMCAwIDAgLjA5LjI5MnEuMDgzLjEzNi4yMi4yMmMuMTY1LjEwMS40NS4xMDEgMS4wMi4xMDEiLz48L2c+PGRlZnM+PGNsaXBQYXRoIGlkPSJhdmFsYW5jaGVfX2EiPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0wIDBoMjR2MjRIMHoiLz48L2NsaXBQYXRoPjwvZGVmcz48L3N2Zz4='],
      // linea
      ['59144 59141', '#232629', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjbGluZWFfX2EpIj48cGF0aCBmaWxsPSIjMDAwIiBkPSJNMjQgMEgwdjI0aDI0eiIvPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0xNy4wMDcgMjBINC40MjRWNi41OTdoMi44OHYxMC44MDVoOS43MDN6bS4wMDEtMTAuODA4YzEuNDE4IDAgMi41NjgtMS4xNjIgMi41NjgtMi41OTZTMTguNDI2IDQgMTcuMDA4IDQgMTQuNDQgNS4xNjIgMTQuNDQgNi41OTZzMS4xNSAyLjU5NiAyLjU2OCAyLjU5NiIvPjwvZz48ZGVmcz48Y2xpcFBhdGggaWQ9ImxpbmVhX19hIj48cGF0aCBmaWxsPSIjZmZmIiBkPSJNMCAwaDI0djI0SDB6Ii8+PC9jbGlwUGF0aD48L2RlZnM+PC9zdmc+'],
      // bttc
      ['199 1029', '#414451', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAYAAADimHc4AAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAA2NSURBVHgB5V2/m9y2EX2XpFAq051TGerc+dS5M69L51NnV97r0unUpdOqS2epTKW9Lql819mVqC6d9v4CwV26rLpLFzxycIvlcgBwl+TuKe/7oD2RAAjOYAYzgx88wZGicHA/xqVTSZ/JbxGkECtJVn5/c6ni3w4VjhQnOBIIwUngc5e+xprYQ6Fy6dal62NiyMEZ4Oheup8f0RB+SILHQAm5dunGMeMaB8RBGOCIbtAQ/RLTEV2DRSMdLx0zLCbGpAyQ3v7CpRLHiYVLV1OqqEkY8AAI30bl0sUUEjEqA2RgJeEvMRws1haP/78J7pvW//fBAiOrptEY4Gj/zP3MsbuOJ4GXaAZLmpTLPoQIrCpaVCXWJm1fWJdeu2e/wggYnAEywL7BburGunTlUjWGHpa2lWgMgBL9wM7wdGhpGJQBout/Rr9ez55Ook9qnwfMoIo0mcWsS8+HNF0HY4B7Ib7IvEcREv61S6/oquKAkI4zQyMZOZi7Jr/EANibAaJrf0LzAjkgsV+OpVP3gUgF3+U8Izul4GLfzrMXA6TBVDm5gxt7zcF7fAruvWbIU03WpbN9xoWdGSDEf4s8/Vmh0Z1LPCC4d5yjYUQMFnswYScG9CQ+Tbgh/YBJkfmuFjsy4XfoiR7Et2ga9WCJTwhRz9DofA3GpbdCm17oJQEy4JL4KZ1vsaduPEZkqCTr0pM+Y1xfCeDDU8RfSiMsPjG4d5qjMSQ0GDRGSTZ+n5tR7Py/JrLRofphTCuHUvjo0aOvJJUunbq0uru7m8Sycs+p3PMYGtFMVePuFy7fr8hAlgpy78yHpThLT/YpBoQ4SH52jMmg28umPb7AhBBT9U0ky/McX+cPqQyBcxID1c4FBsCBZsh6gwwX2mhjwgt3/zqlipMMQMNlE7lv0QSpdlYBMrgzenoMM2TZ4JgQtL0NXiftzmJ1RAdhEbMykoVE39naKRqwB33AfqHrg0HM7Eq5Xbr3i5rhKgMS4uVxuQfxS/fzHg+U8C1w7LPKvRcx/yAmAXPEVc/CEf8KPSG9ngN6rid99BD1q42BPljZiU4rSDj2ATosejocUi8tGRLfoD8sGlHngP+b/OKY/A33frR6nim3z7rmO7RBeI445jsQnw3rE4L2U5J+suaoI6iCORoLrkulUp1X7YtbEpDR+6l6epmcrk6KYG5MyKJh1FWb6K15Xu8btJcqsryftOdKOL7L7Wqi2baEf7AlBV0MWCA+M/Q4V+x7TtZYKNN9MmCfQ+9duajQMOXVmKrLtZfjW9lxi3PdG2bpSaugwYC939VHKycVO6qnJiXOEpYd0zfoLcV9IB3mrXJ7QwraVtAccWTPg7pGUAxzA3fzVtmxfYNB5nM1CIEr5fZGDKnNgG+hY9FD9ZCAs0Q29vqNqCl7jktjO2WL1TSW02vl+o8i3TXuGSABNwMdWTa/iN88ke1le6JGBuopfINRe7+HjGVdlps3JGqEZug5dCxzrAjh7JtEtpehytlhYt/DohHzj1hvzDC+WnTvMbiZ2G+gFHRFE2hMVPwjZMB30JFrv6dWEnQRv0+vr9BMDWomKjqukwlUrZS4Pn7IEGBbuxjAzl4bAbUVlBi1iaTpmWFB7Ur8jQVcrZ0036J7jsA7cTQ5KzTm30EcuYglWFtDfgyIqZ8qU2xjDFzuSHwS/rGUPRVX/4OUpYnaVjH3j0BjhzMP1dt/aJVJR5saN8r1kv94BnwNHe+QgHh/Rrlt0UQLQ6TiQSzjV1QU4th4ou9qHc3QrFx4U+ywemEPVMr12uL0DCjRv4IQsbD1vGVqpib2qTpq8ZT40XsMu7Fj5tIHaccU4Pt0qT+a3MVJSv87QkTnjROxD6qeJ0He1NxyTXz5m3XGVOMQ4CB5Mfb4EAlNPKEExER6iTSeRe49DRphEJ9bDonPBo9NfMgz3oeO0Ui4Va6f0gwtoeO3yD1v4mnqpO1xklFGyct8T8XKyYkfebDnXks7rVwzaMY0k1kP83FsOBtRErSObMiAL9G/oMdl5N695yy9P5a33nki3nAO0So0Zm0VyyTPnWNtrmrgM6nyBl1WE0Cj45cpFfQecWixo7bnPIcOxoSWMpbEmFTXi2aAPsvxzMlUl2ZoVFsqlHKemkDfA5pkGTLAQMdH7YYM3ka5/ar1f41RlnkzFwDQJ8gifBsBI54nsr4Yw0SN+FEmJQExnRgbJO99h4SPcCWNmyMdwrjcV0fLSrXUPEDu+NP78V0X92GA5rwtWxyPxZgWxfrYAg3X7fmCfSBLGNuSQNU2c/c+X413dkQXLU3v/QEBtJ7S9pxLJZ+3kmbQwfsptdEbIgmVpDOZl+i9xGYI5CxN3ILYzZrkvA3ynUby+Z4W6/3z1Xjh472WUw6FXSUgprZC36GM5HuXGMjtmL3yGIhPkAFDN8QGfxslz1IIEBvwKvwfIMWA3i56q2dpA7WXktgc9EF08ogwHddsigExL7kLFumHEsvE/TDPg0ck1rQiA24jZR9jPxjlume62rBj0dEDwSjXVykJMBgHq0T9nxLxCaNcvyUDln0LDmgafmqE1qAZGzbFgNgg2enZIQ8mUgfRe/A/cqhRAzLAIkKISHDKKgVMKg/Wg3vsuZ8SE0rl+vJ3MtgtdyisDd4h4bR6TxN1EDHpezCIRANqX8h7wrsQwirXQ32nzagZ3wjoOMOnAU3/1+/uGXANHefKdYv0AzUCFxKGqKDjx09EDWmxror/eAZoSyeIQlnQVCn5Q4mJMnbVnB9UKfdJ/Es8YBTrc+m6UEeNawbIOHATqWtLCsQU7WLaaWudZoVu+J4RCzk8m3gR1dAolev3qw3DaOgCOjR1oDFtlpGnliyZILFaHqRXWx8ztCU7C//HPQNkrjVml89iFbXwXUYews8Dx6YJS1kt8aAgajs5adWeD9B2dRBb3IwwrcxUQ8x3ntjSQ1xOuJRwKMyU6xvrpdoMWECHUQZjjWnhABrblfKTMItSEAtNzB8KExLz3Bu02GCAcKaCji4CvEI34Z4FUlBF6jWsV56dWhhFJvz8AAbmuXJ9a6n/1olZchrUTKmAp0HZu7u7e8fN/X3nrv3J/flNuyqX/ssTpqRelvmLUu837v5H17h/8Nf9/8/Q8ZVL53JKVsyBPAiK9dnZXbhwbbbhBe2sCG01L8He/jiM18tDuYquiOUt4mcpEE9kldwc6YVaRIWMJYpTQnZ5mo5bW5u0ic4z4xJSwJ79KDwTjee1uTJ/xDbTmPcrd/+fku8Xl48+xRdK3d+7+7+KJJwgvS/AsJ1ydlzdbkokDgTZz/C9cvus61y7E+iVpXrrxjJB0feUAtOR96lf8JSxPWkldS9lPwHFuU9IokLjgb9bjXBSrxgiy9X2ZkCDbi1AqDvzYwxgRR+gv7xF68iayGaPFYKjLCVC+BZxwtaH3hX5+8mgPNeHWW6lzTZof50n2Pznk5Hfz9BMyzJ87qOanQePR1TPxru3oTJAKqUpGXOCrletkxIjkkNCnAXjQQ4TFpBPiEhbYnsMpsDGTk+PIn50f/T0xOi5oU5n/Yv6FfpL8+xO5nsXlPlFKUO9/4W7fyP5/k19j8bi0ZhAJtUWj8Pf3S/Lfo7xFtDGoBGfneJvShkuLvsBEeSsjMtxkNpOh3aG2qxoDvGoITr6DHosiDBoFvG+lTIzNGrhKlFuSGjEZ0fQerdFxpxGkgGiuy4S2V5JY3yZeiBFHhOYhxv5rhLPKNHsbqy3uJIRLj2Wtl1jPDxXiG8Q3xudta71BJnIsM3vrZegjIE+gDLfxkdxRM/zGTlWD8ux990Eg3uJhlF+j5jJrCuEj13RFL/u8jEyDINOielCNgPkwex955EsGhO0wzgsWqdkFbt9hYnP4zhUoeNYAqnTWzhQ2uHbD2mr7erBRfrgwS3DJIa+DOAL5BxfvzXyJ/yKBVofTCvyPyPSBW9+Wqx3UNqOfEZ++T40OUv5/4XS83k/9pUoi56nSfZigDTCIM8u3/rSUIKoFq0PphW7fWpqHzCy23kiZJE+9dFih1OEezNAGmOQxwSqluetns0yc+jhWiv337XKlWjCI99ieGZUUGJKIvWpgwctdjzCeScGED2YYNH0qquO8nPEd8gs0PF1UylLtVFi/anCvmAvZ4+/1kIWwnSORyZSj8XUH/HxKPqddrVAx4cxMzdTk1iUpgotyQjqOZXyDBt8jvXqu/bg6+u60XS19HqqvUvEYXGoz1iFyAjceVhEPozZQ834AbZCE+NZDRV4K/I/QlphgH1mgzCA6BHDJyw61FKrPoNGtbBnd53/1oWV1E1m1NbPKvPLGj2trsE+zTUYA4hMnRnColEHr3PEWFSDV3dGqW+Z2yulvj6Hw7Le56sBP5cyKAOIHR0pokIzTrzbR6emIEQ/R/9P2lYY4SvbgzPAY09HqkKj2ykdy330bCA1HFdK9O8YfPbL1UP5oHOITFMzB96zvcVazwPdW2L5S6L7SRSD3bFAo3L2GmhjGJUBHgMyYipUmGiyfxIGeDwARlSYeJXFpAzwyHS+pkLSIx4TB2FACFn5wMQFvTmm4BDw3jD9kOWYOj6FgzMgRLH+Usau8Z0YKgxkWQ2Jo2JAG8IQb0Z+jc0lI21pWQWJquSj/NZhi2MheBv/A5y7FIIVmcZ3AAAAAElFTkSuQmCC'],
      // celo
      ['42220 11142220', '#fcff52', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjY2Vsb19fYSkiPjxwYXRoIGZpbGw9IiNGQ0ZFNTIiIGQ9Ik0yNCAwSDB2MjRoMjR6Ii8+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTQgNGgxNnY1LjcxNWgtMi43NjVhNS43MTQgNS43MTQgMCAxIDAgMCA0LjU3SDIwVjIwSDR6Ii8+PC9nPjxkZWZzPjxjbGlwUGF0aCBpZD0iY2Vsb19fYSI+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTAgMGgyNHYyNEgweiIvPjwvY2xpcFBhdGg+PC9kZWZzPjwvc3ZnPg=='],
      // fraxtal
      ['252 2523', '#262636', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjZnJheHRhbF9fYSkiPjxwYXRoIGZpbGw9IiMwMDAiIGQ9Ik0yNCAwSDB2MjRoMjR6Ii8+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTYuMDUzIDE0Ljk2OXEuMDc4LjE2LjE2Ny4zMTRjLjA4Ni4xNS4xMjguMjQ1LjExNi4yNjUtLjAxLjAyLS41MzguNTgzLTEuMTc0IDEuMjU3QTkzIDkzIDAgMCAwIDQgMTguMDQ1cS45Ni45NjUgMS45NDggMS44OTlsLjA2OC4wNTYgMS4wMDctMS4wNjYgMS4xNTQtMS4yMjIuMTQ2LS4xNTEuMTQuMDg5cS4yODguMTg2LjU5Ni4zNGMuMTI3LS42NjUuMzU1LTEuMzEzLjYzMi0xLjk0M0w5LjU5NCAxNmMtLjg0LS40MzQtMS4zNTUtMS4zNDQtMS42NjEtMi4zMDZhNSA1IDAgMCAwLS42NjcuMzIyYy0uNDQ2LjMwMS0uNzg1LjY1Ni0xLjIxMy45NTNtMy42MzUtNy44MTNjLS4xMjItLjE4NC0uMjU1LS4zNi0uMzg2LS41MzlhMS4zMyAxLjMzIDAgMCAxLS43MzMtLjQ3NmwtLjE1Ny4wOTYtLjE3OC0uMTc2cS0uNDc5LS40NjctLjk2NC0uOTNjLS40My0uNDE1LS44NzItLjgzOS0uOTc2LS45NDRMNi4xMDQgNCA1LjE1IDUuMDEzYTc2IDc2IDAgMCAwLS45NiAxLjAzYy0uMDA0LjAxLjQ2OC40OCAxLjA0NyAxLjAzOGwxLjEyIDEuMDgzLjA2OC4wNjMtLjEyLjJhNSA1IDAgMCAwLS4xMjUuMjIxYy42MS40MDIgMS4yMzQuNzc3IDEuODcyIDEuMTUyLjQxMi0uNzc1IDEuMTkzLTEuNDQ0IDIuMDgtMS44NzdxLS4xNDgtLjIyMi0uMzA0LS40MzljLS4wNzgtLjEwOS0uMDc4LS4yMTgtLjE0LS4zMjhtOC4wNjUgMS4zMS0uMDgzLS4xNDYgMS4xMi0xLjE4N2MuNjE2LS42NSAxLjExNi0xLjE5MiAxLjExMi0xLjIwMy0uMDE1LS4wNC0xLjk3OS0xLjkyLTIuMDA0LTEuOTItLjAxNSAwLS41MTIuNTEtMS4wOTggMS4xMzRhODYgODYgMCAwIDEtMS4wOSAxLjE0Yy0uMDEuMDA1LS4wNjItLjAyMy0uMTE4LS4wNjItLjExLS4wNzUtLjY2OS4xNzItMS4wMzEuMjYtLjIwMy40NTQtLjM4LjkxOC0uNTYgMS4zNzdxLjI5NC4xNTMuNTYzLjM0NmMuMjkuMjA3Ljk4My43NTMgMS4xODggMS4wNDdxLjA3NC4xMDcuMTQyLjIyM2MuNjUxLS4yNzUgMS4zMTctLjUyNSAxLjk2OS0uODFhNSA1IDAgMCAwLS4xMDgtLjE5OHptLjEyNyA3LjQxLS4yNjYtLjI1Ni4xMi0uMjAzcS4wNzEtLjExNy4xMzYtLjIzOWMtLjU1Ni0uNDg3LTEuMDc4LS45NzItMS42NzUtMS40MzQtLjIxNS42NDgtLjU0NyAxLjIyNS0uOTkyIDEuNjQ3YTMuMiAzLjIgMCAwIDEtLjg0Mi41NTdsLjAzLjE0NmMuMTI1LjU5My40NjggMS4wNDcuNzE4IDEuNTc4cS4wNDguMDk4LjA3OS4yMDMuMTItLjA2Ny4yMzktLjEzN2wuMjAzLS4xMjUuMjE0LjIxNXExLjEwNyAxLjA4IDIuMjI2IDIuMTQ1Yy4wMi4wMDcgMS45MzMtMi4wMTggMS45My0yLjA0MmExNjIgMTYyIDAgMCAwLTIuMTItMi4wNTN6Ii8+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTEyLjAwOCAxOC44NDdhNi44NDEgNi44NDEgMCAwIDEtMi42NjMtMTMuMTQgNi44NCA2Ljg0IDAgMSAxIDIuNjYzIDEzLjE0bTAtMTFhNC4xNjYgNC4xNjYgMCAwIDAtNC4xNjEgNC4xNiA0LjE2NiA0LjE2NiAwIDAgMCA0LjE2IDQuMTYyIDQuMTY2IDQuMTY2IDAgMCAwIDQuMTYyLTQuMTYxIDQuMTY2IDQuMTY2IDAgMCAwLTQuMTYxLTQuMTYxIi8+PC9nPjxkZWZzPjxjbGlwUGF0aCBpZD0iZnJheHRhbF9fYSI+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTAgMGgyNHYyNEgweiIvPjwvY2xpcFBhdGg+PC9kZWZzPjwvc3ZnPg=='],
      // gnosis
      ['100', '#04785c', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjZ25vc2lzX19hKSI+PHBhdGggZmlsbD0iIzNFNjk1NyIgZD0iTTI0IDBIMHYyNGgyNHoiLz48cGF0aCBmaWxsPSIjZmZmIiBkPSJtMTguNjkgOCAuMTUyLjI0QTcuNiA3LjYgMCAwIDEgMjAgMTIuMjY5Yy4wMDggMi4wMzctLjgzIDMuOTkzLTIuMzI5IDUuNDQyLTEuNDk4IDEuNDQ4LTMuNTM3IDIuMjcyLTUuNjcgMi4yODloLS4wMTZjLTQuNDA0IDAtOC0zLjQ5MS03Ljk4NS03Ljc2IDAtMS40MzMuNDEyLTIuODIyIDEuMTc0LTQuMDI5bC4xMzctLjIxOS43MzEuNzA2YTIuNyAyLjcgMCAwIDAtLjM0My42NTUgMi44NSAyLjg1IDAgMCAwIC4xMDggMi4yNjJjLjM0Ni43MS45NzMgMS4yNjIgMS43NDQgMS41MzRhMy4yIDMuMiAwIDAgMCAxLjQxMy4xNDYgMy4xNSAzLjE1IDAgMCAwIDEuMzMtLjQ4TDEyIDE0LjQ3M2wxLjk1LTEuODkxYTMuMTIgMy4xMiAwIDAgMCAyLjU4Ny4yOThjLjQyNi0uMTQuODE1LS4zNyAxLjEzNS0uNjczYTIuODQgMi44NCAwIDAgMCAuODctMi4zODYgMi44IDIuOCAwIDAgMC0uNDYyLTEuMjM5ek02Ljk0IDkuNTYzbDIuMjk0IDIuMjExYy0uMjgzLjIyMi0uNjMyLjM0LS45OTEuMzM2YTEuNyAxLjcgMCAwIDEtMS4xNTYtLjQ2OSAxLjUzIDEuNTMgMCAwIDEtLjQ3NC0xLjExYzAtLjM2NC4xMjItLjY5OC4zMjctLjk2OG04IDIuMDc0IDIuMjctMi4xOWMuMTc2LjI1NS4yNzUuNTYuMjc1Ljg4IDAgLjg3My0uNzMyIDEuNTc4LTEuNjMxIDEuNTc4LS4zNDMgMC0uNjQ4LS4wOTUtLjkxNC0uMjY4bS0yLjkxIDEuNjU3TDUuNDI1IDYuODczbC4yNTktLjI2MmE4LjUgOC41IDAgMCAxIDIuODM3LTEuOTMyQTguOCA4LjggMCAwIDEgMTEuOTMgNGguMDE2YzIuNDE0IDAgNC43MzggMS4wMDQgNi4zNTQgMi43NDJsLjI1Mi4yNjl6TTYuNDk5IDYuODczbDUuNTMyIDUuMzY3IDUuNDU0LTUuMjU4YTcuOCA3LjggMCAwIDAtMi41MjYtMS42NDUgOC4xIDguMSAwIDAgMC0yLjk5Ny0uNTg4aC0uMDE1Yy0yLjA1NyAwLTMuOTc3Ljc0OS01LjQ0OCAyLjEyNCIvPjwvZz48ZGVmcz48Y2xpcFBhdGggaWQ9Imdub3Npc19fYSI+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTAgMGgyNHYyNEgweiIvPjwvY2xpcFBhdGg+PC9kZWZzPjwvc3ZnPg=='],
      // mantle
      ['5000 5003', '#174541', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjbWFudGxlX19hKSI+PHBhdGggZmlsbD0iIzAwMCIgZD0iTTI0IDBIMHYyNGgyNHoiLz48cGF0aCBmaWxsPSIjZmZmIiBkPSJtMTIuODI1IDYuNzQuNDEtMi42NDVBOCA4IDAgMCAwIDEyIDRoLS4wMDV2NS40SDEyYy4yMyAwIC40NS4wMy42Ny4wODVsLjctMi42M2MtLjE4LS4wNS0uMzYtLjA4NS0uNTQ1LS4xMTVNMTAuNyA5Ljc1IDkuMzUgNy40MzVjLS4xNS4wOS0uMzEuMTktLjQ1NS4zbC0xLjYwNS0yLjJjLjMzNS0uMjUuNjk1LS40NyAxLjA2NS0uNjZMOS41OCA3LjI2Yy4yNS0uMTI1LjUtLjIzNS43NjUtLjMybC0uODMtMi41NWE4IDggMCAwIDEgMS4yMi0uMjlsLjQzIDIuNjlxLS4yNy4wMzktLjU0LjExNWwuNyAyLjU4NWMtLjIyLjA1NS0uNDMuMTQ1LS42MjUuMjZNNC44NjUgOC4zNzVsMi40MyAxLjIzNWMtLjEyNS4yNS0uMjM1LjUtLjMyLjc2NWwtMi41OS0uODRxLjE5NS0uNTk5LjQ4LTEuMTZtMTEuNy45NzVMMTQuMjUgMTAuN3EuMTcxLjI5MS4yNi42MmwyLjU4NS0uN3EuMDc2LjI3LjExNS41NGwyLjY5LS40MjVhOCA4IDAgMCAwLS4yOTUtMS4yMjVsLTIuNTUuODM1Yy0uMDgtLjI2NS0uMTktLjUyLS4zMTUtLjc3bDIuMzgtMS4yMjVjLS4xOS0uMzctLjQxLS43My0uNjU1LTEuMDY1bC0yLjIgMS42MDVjLjExLjE1LjIxLjMuMy40Nk0xNC40NiA0LjM4NWMuNC4xMy43OS4yOSAxLjE2LjQ4TDE0LjM4NSA3LjI5YTUgNSAwIDAgMC0uNzYtLjMxNXptLjE5NSAzLTEuMzYgMi4zNmMuMi4xMTUuMzguMjUuNTQuNDE1bDMuODEtMy44MjVhOCA4IDAgMCAwLS45NS0uODE1TDE1LjEyIDcuNjlxLS4yMjUtLjE2NS0uNDY1LS4zem0tNC45MSAzLjMyLTIuMzYtMS4zNmMuMDk1LS4xNi4yLS4zMTUuMzA1LS40NjVMNS41MiA3LjMwNWMuMjUtLjM0LjUyLS42Ni44MTUtLjk1bDMuODI1IDMuODFxLS4yNDEuMjQtLjQxNS41NG0tMi44OS0uMDc1IDIuNjMuN3EtLjA4NC4zMjQtLjA4NS42N0g0YzAtLjQxNS4wMy0uODM1LjEtMS4yNGwyLjY0LjQxYy4wMy0uMTguMDctLjM2NS4xMTUtLjU0bTkuODUgMy43NiAyLjQzIDEuMjM1Yy4xOS0uMzc1LjM1LS43NjUuNDgtMS4xNmwtMi41OS0uODRhNS40IDUuNCAwIDAgMS0uMzIuNzY1bS0zLjQtLjE0IDEuMzQgMi4zMTVxLjI0MS0uMTM1LjQ2LS4zbDEuNjA1IDIuMmMtLjMzNS4yNS0uNjk1LjQ3LTEuMDY1LjY2TDE0LjQyIDE2Ljc0Yy0uMjUuMTI1LS41LjIzNS0uNzcuMzJsLjgzNSAyLjU1Yy0uNC4xMjUtLjgxLjIyNS0xLjIyNS4yOWwtLjQyNS0yLjY5cS4yNy0uMDM5LjU0LS4xMTVsLS43LTIuNTg1cS4zMzEtLjA4OS42MjUtLjI2em0tNS44Ny40TDkuNzUgMTMuM2MtLjExNS0uMTktLjItLjQtLjI2LS42MmwtMi41ODUuN3EtLjA3Ni0uMjctLjExNS0uNTRsLTIuNjkuNDI1cS4wOTkuNjI0LjI5NSAxLjIyNWwyLjU1LS44MzVxLjEyOC4zOTYuMzE1Ljc3TDQuODggMTUuNjVjLjE5LjM3LjQxLjczLjY1NSAxLjA2NWwyLjItMS42MDVjLS4xMS0uMTUtLjIxLS4zLS4zLS40Nm0yLjEwNSA0Ljk2NWMtLjQtLjEzLS43OS0uMjktMS4xNi0uNDhsMS4yMy0yLjQyNXEuMzc1LjE4OC43NjUuMzE1em0tLjE5NS0zIDEuMzYtMi4zNmEyLjYgMi42IDAgMCAxLS41NC0uNDFsLTMuODEgMy44MjVjLjI5NS4yOS42MTUuNTY1Ljk1LjgxbDEuNTc1LTIuMTY1cS4yMjUuMTU4LjQ2NS4zbTQuOTEtMy4zMiAyLjM1NSAxLjM2cS0uMTM1LjI0Ni0uMy40N2wyLjE2NSAxLjU3cS0uMzY3LjUxMS0uODEuOTU1bC0zLjgyNS0zLjgxNXEuMjQxLS4yNC40MTUtLjU0bS0yLjkyNSAxLjIyLS43IDIuNjNjLjE4LjA1LjM2LjA4NS41NDUuMTE1bC0uNDEgMi42NDVjLjQwNS4wNjUuODIuMDk1IDEuMjM1LjA5NWguMDA1di01LjRIMTJxLS4zMzktLjAwMS0uNjctLjA4NW0zLjE4NS0xLjg0NXEuMDg0LS4zMjQuMDg1LS42N0gyMGMwIC40MTUtLjAzLjgzNS0uMSAxLjI0bC0yLjY0LS40MWMtLjAzLjE4LS4wNy4zNjUtLjExNS41NHoiLz48L2c+PGRlZnM+PGNsaXBQYXRoIGlkPSJtYW50bGVfX2EiPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0wIDBoMjR2MjRIMHoiLz48L2NsaXBQYXRoPjwvZGVmcz48L3N2Zz4='],
      // memecore
      ['4352 43522', '#b64181', 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNTAwIiBoZWlnaHQ9IjUwMCIgdmlld0JveD0iMCAwIDUwMCA1MDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTQxNi42NjcgMTMxLjA0N0gzOTIuODU4VjE2Ni43NjFIMzU3LjE0NFYyMDIuNDc1SDMyMS40MjlWMTY2Ljc2MUgyODUuNzE1VjEzMS4wNDdIMjUwLjAwMVYxNjYuNzYxSDIxNC4yODZWMjAyLjQ3NUgxNzguNTcyVjE2Ni43NjFIMTQyLjg1OFYxMzEuMDQ3SDEwNy4xNDRWMzgxLjA0N0g0MjguNTcyVjEzMS4wNDdINDE2LjY2N1pNMzIxLjQyOSAyNTAuMDk0VjI3My45MDRIMjUwLjAwMVYzMDkuNjE4SDMyMS40MjlWMzQ1LjMzM0gyMTQuMjg2VjIzOC4xOUgzMjEuNDI5VjI1MC4wOTRaIiBmaWxsPSIjOUY3QUY4Ii8+PHBhdGggZD0iTTcxLjQyOTEgOTUuMzMyVjEzMS4wNDZIMzUuNzE0OFY0MTYuNzYxSDcxLjQyOTFWMTMxLjA0NkgxMDcuMTQzVjk1LjMzMkg3MS40MjkxWiIgZmlsbD0iIzM3MUQ3MCIvPjxwYXRoIGQ9Ik0yMTQuMjg2IDIzOC4xODlWMzQ1LjMzMkgzMjEuNDI5VjMwOS42MThIMjUwLjAwMVYyNzMuOTAzSDMyMS40MjlWMjM4LjE4OUgyMTQuMjg2WiIgZmlsbD0iIzM3MUQ3MCIvPjxwYXRoIGQ9Ik0yNTAuMDAxIDEzMS4wNDZIMjE0LjI4NlY5NS4zMzJIMjUwLjAwMVYxMzEuMDQ2WiIgZmlsbD0iIzM3MUQ3MCIvPjxwYXRoIGQ9Ik0yMTQuMjg2IDEzMS4wNDZWMTY2Ljc2MUgxNzguNTcyVjEzMS4wNDZIMjE0LjI4NloiIGZpbGw9IiMzNzFENzAiLz48cGF0aCBkPSJNMzU3LjE0MyA5NS4zMzJWMTMxLjA0NkgzMjEuNDI5VjE2Ni43NjFIMzU3LjE0M1YxMzEuMDQ2SDM5Mi44NThWOTUuMzMySDM1Ny4xNDNaIiBmaWxsPSIjMzcxRDcwIi8+PHBhdGggZD0iTTE0Mi44NTcgMTMxLjA0NkgxMDcuMTQzVjk1LjMzMkgxNDIuODU3VjEzMS4wNDZaIiBmaWxsPSIjQ0JCQkZCIi8+PHBhdGggZD0iTTE3OC41NzIgMTY2Ljc2MUgxNDIuODU3VjEzMS4wNDZIMTc4LjU3MlYxNjYuNzYxWiIgZmlsbD0iI0NCQkJGQiIvPjxwYXRoIGQ9Ik0yMTQuMjg2IDE2Ni43NjFWMjAyLjQ3NUgxNzguNTcyVjE2Ni43NjFIMjE0LjI4NloiIGZpbGw9IiNDQkJCRkIiLz48cGF0aCBkPSJNMjUwIDEzMS4wNDZWMTY2Ljc2MUgyMTQuMjg2VjEzMS4wNDZIMjUwWiIgZmlsbD0iI0NCQkJGQiIvPjxwYXRoIGQ9Ik0yODUuNzE0IDEzMS4wNDZIMjUwVjk1LjMzMkgyODUuNzE0VjEzMS4wNDZaIiBmaWxsPSIjQ0JCQkZCIi8+PHBhdGggZD0iTTMyMS40MjkgMTY2Ljc2MVYxMzEuMDQ2SDI4NS43MTRWMTY2Ljc2MUgzMjEuNDI5WiIgZmlsbD0iI0NCQkJGQiIvPjxwYXRoIGQ9Ik0zNTcuMTQzIDE2Ni43NjFIMzIxLjQyOVYyMDIuNDc1SDM1Ny4xNDNWMTY2Ljc2MVoiIGZpbGw9IiNDQkJCRkIiLz48cGF0aCBkPSJNMzkyLjg1NyAxMzEuMDQ2VjE2Ni43NjFIMzU3LjE0M1YxMzEuMDQ2SDM5Mi44NTdaIiBmaWxsPSIjQ0JCQkZCIi8+PHBhdGggZD0iTTQyOC41NzIgMTMxLjA0NkgzOTIuODU3Vjk1LjMzMkg0MjguNTcyVjEzMS4wNDZaIiBmaWxsPSIjQ0JCQkZCIi8+PHBhdGggZD0iTTQyOC41NzIgMTMxLjA0NlYzODEuMDQ2SDEwNy4xNDNWMTMxLjA0Nkg3MS40Mjg3VjQxNi43NjFINDY0LjI4NlYxMzEuMDQ2SDQyOC41NzJaIiBmaWxsPSIjQ0JCQkZCIi8+PHBhdGggZD0iTTcxLjQyODYgOTUuMjQxNlY1OS41MjczSDE0Mi44NTdWOTUuMjQxNkg3MS40Mjg2WiIgZmlsbD0iIzE3MDczOCIvPjxwYXRoIGQ9Ik0yMTQuMjg2IDk1LjI0MTZWMTMwLjk1NkgxNDIuODU3Vjk1LjI0MTZIMjE0LjI4NloiIGZpbGw9IiMxNzA3MzgiLz48cGF0aCBkPSJNMjg1LjcxNCA5NS4yNDE2SDIxNC4yODZWNTkuNTI3M0gyODUuNzE0Vjk1LjI0MTZaIiBmaWxsPSIjMTcwNzM4Ii8+PHBhdGggZD0iTTM1Ny4xNDMgOTUuMjQxNlYxMzAuOTU2SDI4NS43MTRWOTUuMjQxNkgzNTcuMTQzWiIgZmlsbD0iIzE3MDczOCIvPjxwYXRoIGQ9Ik00MjguNTcxIDk1LjI0MTZIMzU3LjE0M1Y1OS41MjczSDQyOC41NzFWOTUuMjQxNloiIGZpbGw9IiMxNzA3MzgiLz48cGF0aCBkPSJNNDY0LjI4NiAxMzAuOTU2Vjk1LjI0MTZINDI4LjU3MVYxMzAuOTU2SDQ2NC4yODZaIiBmaWxsPSIjMTcwNzM4Ii8+PHBhdGggZD0iTTQ2NC4yODYgNDE2LjY3VjEzMC45NTZINTAwVjQxNi42N0g0NjQuMjg2WiIgZmlsbD0iIzE3MDczOCIvPjxwYXRoIGQ9Ik0zNS43MTQzIDQxNi42N0g0NjQuMjg2VjQ1Mi4zODRIMzUuNzE0M1Y0MTYuNjdaIiBmaWxsPSIjMTcwNzM4Ii8+PHBhdGggZD0iTTM1LjcxNDMgMTMwLjk1NlY0MTYuNjdIMFYxMzAuOTU2SDM1LjcxNDNaIiBmaWxsPSIjMTcwNzM4Ii8+PHBhdGggZD0iTTM1LjcxNDMgMTMwLjk1Nkg3MS40Mjg2Vjk1LjI0MTZIMzUuNzE0M1YxMzAuOTU2WiIgZmlsbD0iIzE3MDczOCIvPjwvc3ZnPg=='],
      // taiko
      ['167000 167013', '#c91471', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjdGFpa29fX2EpIj48cGF0aCBmaWxsPSIjRTgxODk5IiBkPSJNMjQgMEgwdjI0aDI0eiIvPjxwYXRoIGZpbGw9IiNGQUZBRkEiIGQ9Im0xOS42NjQgMTYuMzItMi43NDItMy42NWExLjc1IDEuNzUgMCAwIDAtMS4yMDgtLjY4Ny4zNC4zNCAwIDAgMS0uMjU2LS4xNjUuMzMuMzMgMCAwIDEtLjAxOC0uM2MuMTg5LS40MjUuMi0uOTE4LS4wMDItMS4zN2wtMS44NTUtNC4xNTFBMS43MyAxLjczIDAgMCAwIDEyIDQuOTgyYTEuNzMgMS43MyAwIDAgMC0xLjU4MyAxLjAxNWwtMS44NTUgNC4xNTJjLS4yMDEuNDUtLjE5Ljk0NC0uMDAzIDEuMzY5YS4zMy4zMyAwIDAgMS0uMDE3LjMuMzQuMzQgMCAwIDEtLjI1Ni4xNjVjLS40Ny4wNTItLjkxLjI5LTEuMjA4LjY4NmwtMi43NDIgMy42NWExLjY3IDEuNjcgMCAwIDAtLjEwNSAxLjg1MmMuMzQ0LjU4MiAxLjAwNi45MSAxLjY4OC44MzZsNC41OTctLjUwMmMuNDk5LS4wNTQuOTMtLjMxIDEuMjEtLjY4MmEuMzQzLjM0MyAwIDAgMSAuNTQ4IDBjLjI4LjM3My43MTEuNjI4IDEuMjEuNjgybDQuNTk3LjUwMmExLjc0IDEuNzQgMCAwIDAgMS42ODgtLjgzNiAxLjY3IDEuNjcgMCAwIDAtLjEwNS0xLjg1MU05Ljc2IDEwLjY3bDEuODU4LTQuMTU3YS40MTkuNDE5IDAgMCAxIC43NjQgMGwxLjg1OCA0LjE1N2EuNDIuNDIgMCAwIDEtLjAzNS40MDIuNDQuNDQgMCAwIDEtLjM2My4xOTJoLTMuNjg1YS40NC40NCAwIDAgMS0uMzYzLS4xOTIuNDIuNDIgMCAwIDEtLjAzNC0uNDAybS45NTQgNi4zMjhhLjQzLjQzIDAgMCAxLS4zMzkuMjNsLTQuNjAxLjUwMmEuNDIuNDIgMCAwIDEtLjQwOC0uMjAxLjQuNCAwIDAgMSAuMDI2LS40NDdsMi43NDUtMy42NTRhLjQ0LjQ0IDAgMCAxIC4zNzItLjE3Mi40My40MyAwIDAgMSAuMzUxLjIxMWwuMDAzLjAwNSAxLjgzOCAzLjEyLjAwMi4wMDRhLjQyLjQyIDAgMCAxIC4wMTIuNDAzem0xLjY2My0xLjQxYS40NC40NCAwIDAgMS0uNzU2IDBsLTEuNDEyLTIuMzk2YS40Mi40MiAwIDAgMSAwLS40MjcuNDQuNDQgMCAwIDEgLjM3OC0uMjE1aDIuODIzYy4xNTUgMCAuMy4wOC4zNzguMjE0YS40Mi40MiAwIDAgMSAwIC40Mjd6bTYuMjU2IDEuOTRhLjQyLjQyIDAgMCAxLS40MDguMjAzbC00LjYwMS0uNTAyYS40My40MyAwIDAgMS0uMzQtLjIzLjQyLjQyIDAgMCAxIC4wMTItLjQwM2wuMDAzLS4wMDUgMS44MzgtMy4xMi4wMDMtLjAwNGEuNDM4LjQzOCAwIDAgMSAuNzI0LS4wNGwyLjc0NCAzLjY1NmMuMDk4LjEzLjEwNy4zMDUuMDI1LjQ0NiIvPjwvZz48ZGVmcz48Y2xpcFBhdGggaWQ9InRhaWtvX19hIj48cGF0aCBmaWxsPSIjZmZmIiBkPSJNMCAwaDI0djI0SDB6Ii8+PC9jbGlwUGF0aD48L2RlZnM+PC9zdmc+'],
      // xdc
      ['50 51', '#244b83', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjeGRjX19hKSI+PHBhdGggZmlsbD0iIzlGRjNGRiIgZD0iTTI0IDBIMHYyNGgyNHoiLz48cGF0aCBmaWxsPSIjMDAwIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGQ9Im0xMC4wNTggOS4yMS0yLjE5NiAyLjcxNSAyLjMxMiAyLjg2Ny0xLjI4Ni4wMDJxLS4zOTcgMC0uNjkzLS4zNjRsLTEuMjE3LTEuNTEzLTEuMjEzIDEuNTE2cS0uMjk1LjM2Ny0uNjkzLjM2N2gtLjg0OHEtLjE5OSAwLS4yMjQtLjE3NSAwLS4wODcuMDg0LS4xOTJsMi4wMDMtMi41MDYtMS44OTMtMi4zNDFxLS4wODMtLjEwMS0uMDg0LS4xOTEtLjAwMS0uMTguMjE4LS4xOGguODU2cS4zOTggMCAuNjk4LjM2OWwxLjA5IDEuMzU1IDEuMDktMS4zNTdxLjI5NC0uMzY0LjY5Ny0uMzdoLjI4NHptOS44MzIgNS4xNzRhLjQuNCAwIDAgMS0uMTIuMjgyLjQuNCAwIDAgMS0uMjg3LjExN2wtMS44MDkuMDAxcS0xLjcyNiAwLTIuNTE1LS42NzFhMi4wNCAyLjA0IDAgMCAxLS41NTItLjc3N3EuMjE2LS41Ny4yMTQtMS4zNC0uMDAyLS43NjYtLjIxOC0xLjMzOC4xOTQtLjQ3LjU1LS43OC43ODYtLjY3NCAyLjUxMy0uNjc2bDEuOTI2LS4wMDJhLjQyLjQyIDAgMCAxIC4yODkuMTE3LjQuNCAwIDAgMSAuMTE5LjI4MXYuNzAzbC0yLjI4Ny4wMDJxLTEuMDY5IDAtMS40NTcuMzg1LS4zOS4zODUtLjM4NiAxLjMwOS4wMDEuOTIzLjM4OCAxLjMwNXQxLjQ1Ny4zOGwyLjE3NS0uMDAyem0tNS41NDgtMy43MjZxLjA4LjE5Mi4xMy4zODkuMTExLjQ3LjEwOC45NTJhNCA0IDAgMCAxLS4xMDYuOTUgMi42IDIuNiAwIDAgMS0uMTI4LjM4OWMtLjEzLjMxLS4zMTIuNTcyLS41NS43NzdxLS43ODkuNjcyLTIuNTE1LjY3NWgtLjgwNGwtLjg4Ni0xLjEgMS42NDUtLjAwMXExLjA2OCAwIDEuNDU1LS4zODN0LjM4NS0xLjMwN3EwLS45MjQtLjM4Ny0xLjMwNy0uMzg2LS4zODQtMS40NTctLjM4M2wtMS43Ni4wMDIuODkxLTEuMTAxLjkxMS0uMDAycTEuNzI5LS4wMDIgMi41MTYuNjczYy4yNC4yMDMuNDIxLjQ2Ni41NTIuNzc3TTkuMzIgMTMuMzQ0bC0xLjE0Mi0xLjQxNSAxLjEzOC0xLjQxNHoiIGNsaXAtcnVsZT0iZXZlbm9kZCIvPjwvZz48ZGVmcz48Y2xpcFBhdGggaWQ9InhkY19fYSI+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTAgMGgyNHYyNEgweiIvPjwvY2xpcFBhdGg+PC9kZWZzPjwvc3ZnPg=='],
      // world
      ['480 4801', '#292929', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjd29ybGRfX2EpIj48cGF0aCBmaWxsPSIjMDAwIiBkPSJNMjQgMEgwdjI0aDI0eiIvPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0xNi4wMTEgNS4wN0E3Ljg0IDcuODQgMCAwIDAgMTIgNGE3Ljg0IDcuODQgMCAwIDAtNC4wMTEgMS4wNyA4IDggMCAwIDAtMi45MiAyLjkxOUE3Ljg0IDcuODQgMCAwIDAgNCAxMnEwIDIuMTczIDEuMDcgNC4wMTFhOCA4IDAgMCAwIDIuOTE5IDIuOTJBNy44NCA3Ljg0IDAgMCAwIDEyIDIwYTcuODQgNy44NCAwIDAgMCA0LjAxMS0xLjA3IDggOCAwIDAgMCAyLjkyLTIuOTE5QTcuODQgNy44NCAwIDAgMCAyMCAxMmE3Ljg0IDcuODQgMCAwIDAtMS4wNy00LjAxMSA4IDggMCAwIDAtMi45MTktMi45Mm0tMy41MiA5LjgyN2MtLjkxNCAwLTEuNjI3LS4yNjgtMi4xODUtLjc4YTIuNDQgMi40NCAwIDAgMS0uNzM1LTEuMjkzaDguNjQ2YTYuNiA2LjYgMCAwIDEtLjYyNCAyLjA3M3ptLTIuOTItMy43Yy4xMTEtLjQ5LjM1Ny0uOTM1LjczNS0xLjI5Mi41NTgtLjUxMiAxLjI3LS43OCAyLjE4NC0uNzhoNS4xMDNhNiA2IDAgMCAxIC42MjQgMi4wNzN6TTYuNTg1IDguODE0YTYuMjQgNi4yNCAwIDAgMSAyLjI3My0yLjI5NSA2LjE3IDYuMTcgMCAwIDEgMy4xNjQtLjg0N2MxLjE2IDAgMi4yMDYuMjkgMy4xNjUuODQ3LjQ5LjI5LjkxMy42MjQgMS4zMTQgMS4wMjVoLTQuMDMzYy0uOTE0IDAtMS43MzguMi0yLjQ1MS41OGE0LjAzIDQuMDMgMCAwIDAtMS42NSAxLjU4MiA0LjYgNC42IDAgMCAwLS41MzQgMS41MTVINS44NWE2IDYgMCAwIDEgLjc4LTIuMzg0em04LjU4IDguNjY5QTYuMTcgNi4xNyAwIDAgMSAxMiAxOC4zM2E2LjE3IDYuMTcgMCAwIDEtMy4xNjQtLjg0NyA2LjI0IDYuMjQgMCAwIDEtMi4yNzMtMi4yOTUgNS45IDUuOSAwIDAgMS0uNzgtMi4zNjJoMS45ODNjLjA5LjUzNC4yNjcgMS4wNDcuNTM1IDEuNTE1LjQuNjY4Ljk1OCAxLjE4IDEuNjQ5IDEuNTgyLjcxMy4zNzkgMS41MzguNTggMi40NTEuNThoNC4wMTFhNiA2IDAgMCAxLTEuMjcuOTh6Ii8+PC9nPjxkZWZzPjxjbGlwUGF0aCBpZD0id29ybGRfX2EiPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0wIDBoMjR2MjRIMHoiLz48L2NsaXBQYXRoPjwvZGVmcz48L3N2Zz4='],
      // sonic
      ['146 14601', '#2354c3', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjc29uaWNfX2EpIj48cGF0aCBmaWxsPSIjMDAwIiBkPSJNMjQgMEgwdjI0aDI0eiIvPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0xMy42MzEgMTMuOTRoLjAwMnptLS4wMDEuMDAxYy0zLjAyMy45MDctNS41MjMgMi4yMy03LjA4OSAzLjc4bC0uMDY5LjA3Yy40MTcuMzkzLjg3My43NDUgMS4zNjcgMS4wNDRsLjEwNi0uMTNhMjAgMjAgMCAwIDEgNS42ODUtNC43NjRtLjM1LTEuMzQ0SDRjLjEyIDEuNjE3LjcyMiAzLjEgMS42NjYgNC4zMDdsLjA0My0uMDQ0Yy45Ny0uOTU1IDIuMjMxLTEuODIzIDMuNzUzLTIuNTggMS4zMzQtLjY2NCAyLjg2Ni0xLjIzNCA0LjUxOC0xLjY4M20tMy44MjYtNi42NDhhMTguNiAxOC42IDAgMCAwIDkuODQ1IDUuMTQ5QzE5LjU0OSA3LjEwNSAxNi4xNDcgNCAxMi4wMTQgNGE4LjEgOC4xIDAgMCAwLTMuMDgyLjYxYy4zODYuNDY0Ljc5OC45MTUgMS4yMjIgMS4zMzltLTMuNjEzLjMyOWMxLjU2NiAxLjU1MyA0LjA2NyAyLjg3NCA3LjA5MSAzLjc4M2EyMCAyMCAwIDAgMS00LjMyNi0zLjI2NiAyMCAyMCAwIDAgMS0xLjM2My0xLjVsLS4xMDYtLjEzYTggOCAwIDAgMC0xLjM2NCAxLjA0NHptMy42MTMgMTEuNzcyYTE5IDE5IDAgMCAwLTEuMjIyIDEuMzQgOCA4IDAgMCAwIDMuMDgyLjYxYzQuMTMzIDAgNy41MzUtMy4xMDYgNy45ODYtNy4xYTE4LjYgMTguNiAwIDAgMC05Ljg0NSA1LjE1ek05LjQ2IDkuNzE4Yy0xLjUyLS43NTctMi43ODItMS42MjYtMy43NTEtMi41OGwtLjA0My0uMDQzQTcuOTMgNy45MyAwIDAgMCA0IDExLjQwM2g5Ljk3OGMtMS42NTEtLjQ1LTMuMTgyLTEuMDItNC41MTgtMS42ODUiLz48L2c+PGRlZnM+PGNsaXBQYXRoIGlkPSJzb25pY19fYSI+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTAgMGgyNHYyNEgweiIvPjwvY2xpcFBhdGg+PC9kZWZzPjwvc3ZnPg=='],
      // unichain
      ['130 1301', '#c80874', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjdW5pY2hhaW5fX2EpIj48cGF0aCBmaWxsPSIjRjUwREI0IiBkPSJNMjQgMEgwdjI0aDI0eiIvPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0yMCAxMS44NDhBNy44NDcgNy44NDcgMCAwIDEgMTIuMTUyIDRoLS4zMDR2Ny44NDhINHYuMzA0QTcuODQ3IDcuODQ3IDAgMCAxIDExLjg0OCAyMGguMzA0di03Ljg0OEgyMHoiLz48L2c+PGRlZnM+PGNsaXBQYXRoIGlkPSJ1bmljaGFpbl9fYSI+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTAgMGgyNHYyNEgweiIvPjwvY2xpcFBhdGg+PC9kZWZzPjwvc3ZnPg=='],
      // abstract
      ['2741', '#04ac65', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjYWJzdHJhY3RfX2EpIj48cGF0aCBmaWxsPSIjMDU0NzI5IiBkPSJNMjQgMEgwdjI0aDI0eiIvPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Im0xNC41MzIgMTQuNDY3IDMuMjA5IDMuMTc5LTEuNTA2IDEuNDktMy4yMDgtMy4xNzdhMS40NSAxLjQ1IDAgMCAwLTEuMDI5LS40MjFjLS4zOSAwLS43NTIuMTQ4LTEuMDI4LjQyMWwtMy4yMDggMy4xNzktMS41MDYtMS40OTIgMy4yMDgtMy4xNzl6bS41MzUtLjkxNiA0LjM4MyAxLjE2Mi41NS0yLjA0LTQuMzgyLTEuMTZhMS40NCAxLjQ0IDAgMCAxLTEuMDI4LTEuNzY1bDEuMTczLTQuMzQtMi4wNTgtLjU0Ni0xLjE3NCA0LjM0MSAyLjUzNCA0LjM0NnptLTYuMTM0IDBMNC41NSAxNC43MTMgNCAxMi42NzNsNC4zODItMS4xNkExLjQ0IDEuNDQgMCAwIDAgOS40MSA5Ljc0N2wtMS4xNzMtNC4zNCAyLjA1OC0uNTQ2IDEuMTczIDQuMzQxLTIuNTMzIDQuMzQ2eiIvPjwvZz48ZGVmcz48Y2xpcFBhdGggaWQ9ImFic3RyYWN0X19hIj48cGF0aCBmaWxsPSIjZmZmIiBkPSJNMCAwaDI0djI0SDB6Ii8+PC9jbGlwUGF0aD48L2RlZnM+PC9zdmc+'],
      // berachain
      ['80094 80069', '#935222', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjYmVyYWNoYWluX19hKSI+PHBhdGggZmlsbD0iIzQ3MjkyMCIgZD0iTTAgMGgyNHYyNEgweiIvPjxwYXRoIGZpbGw9IiNGQjk5NDIiIGQ9Ik0xMS41MDMgMTEuMTU4YTEgMSAwIDAgMS0uMDMyLS4xMzVsLS4wMTMtLjA2NC0uMDM1LS4xMzZjLjIwOC0uMzAzIDEuMjAyLTEuODg0LjA3MS0yLjktMS4yNTUtMS4xMjYtMi43MjIuMzUtMi43MjIuMzVsLjAwNC4wMDdhMy42MyAzLjYzIDAgMCAwLTIuMDctLjAwNmMtLjAwOC0uMDA5LTEuNDctMS40NzQtMi43MjItLjM1LTEuMjUyIDEuMTIzLjEgMi45NC4xMDcgMi45NWExIDEgMCAwIDAtLjAzMy4xMzFDMy45MjIgMTEuNzgzIDMgMTIuMDIzIDMgMTMuMzc4cy45NjUgMi40NyAyLjkzNCAyLjQ3aC44MDhjLjAwMy4wMDQuMzM2LjQ1OCAxLjAyLjQ1OC42MzMgMCAxLjA1Mi0uNDU1IDEuMDU2LS40NTloLjc3YzEuOTcgMCAyLjkzNC0xLjA4OCAyLjkzNC0yLjQ2OSAwLTEuMjYyLS44LTEuNTU3LTEuMDE5LTIuMjJtOS40MDktMS41NDhzLjE0Ni0xLjMwNi0uOTY3LTEuNTg2VjcuNWgtLjg2MnYuNTFjLTEuMTc0LjI1LTEuMDIzIDEuNi0xLjAyMyAxLjZ2LjIyNHMtLjE1MSAxLjM1IDEuMDIzIDEuNnYxLjEyYy0xLjIzNy4yMTgtMS4wODEgMS42MTItMS4wODEgMS42MTJ2LjIyM3MtLjE1MSAxLjM1IDEuMDIzIDEuNnYuNTFoLjg2MnYtLjUyM2MxLjExMy0uMjguOTY2LTEuNTg3Ljk2Ni0xLjU4N2EuMDg2LjA4NiAwIDAgMCAuMDg5LS4wODR2LS4wNTRhLjA4Ni4wODYgMCAwIDAtLjA4OC0uMDg1cy4xNDUtMS4yOTUtLjk1My0xLjU4M3YtMS4xNWgtLjAxM2MxLjE3NS0uMjUgMS4wMjQtMS41OTkgMS4wMjQtMS41OTlBLjA4Ny4wODcgMCAwIDAgMjEgOS43NXYtLjA1NGEuMDg3LjA4NyAwIDAgMC0uMDg4LS4wODVtLS43MDMgNC41NTZoLS4wNzlhLjA4Ny4wODcgMCAwIDAtLjA4OC4wODV2LjA1NGMwIC4wNDYuMDQuMDg1LjA4OC4wODVoLjA4YzAgLjgxLS4yOC45NDYtLjM3NC45NjlhLjAyNC4wMjQgMCAwIDEtLjAzLS4wMjN2LS4yNThjMC0uMTQzLS4wOTUtLjIyMS0uMTktLjI2M2EuNDYuNDYgMCAwIDAtLjM3NyAwYy0uMDk1LjA0Mi0uMTkuMTItLjE5LjI2M3YuMjU4YS4wMjQuMDI0IDAgMCAxLS4wMjkuMDIzYy0uMDkzLS4wMjMtLjM3NC0uMTU4LS4zNzQtLjk3di0uMjIzYzAtLjgxLjI4LS45NDcuMzczLS45Ny4wMTYtLjAwMy4wMy4wMDguMDMuMDIzdi4yNThjMCAuMTQzLjA5Ni4yMjEuMTkuMjY0YS40Ny40NyAwIDAgMCAuMzc4IDBjLjA5NC0uMDQzLjE4OC0uMTIxLjE4OC0uMjY0di0uMjU4YzAtLjAxNS4wMTUtLjAyNi4wMy0uMDIzLjA5NC4wMjMuMzc0LjE1OC4zNzQuOTdtLS4wMi00LjMzMmguMDc4YzAgLjgxMi0uMjguOTQ3LS4zNzQuOTdhLjAyNC4wMjQgMCAwIDEtLjAzLS4wMjN2LS4yNThjMC0uMTQzLS4wOTQtLjIyMS0uMTg4LS4yNjRhLjQ2LjQ2IDAgMCAwLS4zNzggMGMtLjA5NS4wNDMtLjE4OS4xMi0uMTg5LjI2NHYuMjU4YzAgLjAxNS0uMDE1LjAyNi0uMDMuMDIyLS4wOTQtLjAyMy0uMzc0LS4xNTktLjM3NC0uOTY5VjkuNjFjMC0uODExLjI4LS45NDcuMzc0LS45N2EuMDI0LjAyNCAwIDAgMSAuMDMuMDI0di4yNThjMCAuMTQyLjA5NS4yMi4xODkuMjYzLjEyLjA1NC4yNTguMDU0LjM3OCAwIC4wOTQtLjA0Mi4xODktLjEyLjE4OS0uMjYzdi0uMjU4YzAtLjAxNi4wMTQtLjAyNy4wMy0uMDIzLjA5NC4wMjMuMzczLjE2LjM3My45N2gtLjA3OWEuMDg2LjA4NiAwIDAgMC0uMDg4LjA4NHYuMDU0YzAgLjA0Ny4wNC4wODUuMDg4LjA4NW0tMy41ODkgMi4wODJzLjE1Mi0xLjM1Ny0xLjAzMy0xLjYwMXYtMS4yMkMxNi43MiA4LjgzNSAxNi41NyA3LjUgMTYuNTcgNy41aC0uNjQ1YzAgLjgxMi0uMjguOTQ3LS4zNzMuOTdhLjAyNC4wMjQgMCAwIDEtLjAzLS4wMjN2LS4yNTljMC0uMTQyLS4wOTUtLjIyLS4xOS0uMjYzYS40Ni40NiAwIDAgMC0uMzc3IDBjLS4wOTQuMDQzLS4xODkuMTItLjE4OS4yNjN2LjI1OWMwIC4wMTUtLjAxNS4wMjYtLjAzLjAyMi0uMDk0LS4wMjMtLjM3My0uMTU5LS4zNzMtLjk2OWgtLjY0NXMtLjE1NSAxLjM4NSAxLjA3IDEuNjA5djEuMjA0Yy0xLjE5NC4yNC0xLjA0IDEuNjAzLTEuMDQgMS42MDN2LjIyNHMtLjE1NCAxLjM2NCAxLjA0IDEuNjAzdjEuMTQ5Yy0xLjIyNS4yMjMtMS4wNyAxLjYwOC0xLjA3IDEuNjA4aC42NDVjMC0uODExLjI4LS45NDYuMzczLS45NjlhLjAyNC4wMjQgMCAwIDEgLjAzLjAyM3YuMjU4YzAgLjE0My4wOTUuMjIxLjE5LjI2NGEuNDcuNDcgMCAwIDAgLjM3NyAwYy4wOTQtLjA0My4xODktLjEyMS4xODktLjI2NHYtLjI1OGMwLS4wMTYuMDE1LS4wMjcuMDMtLjAyMy4wOTQuMDIzLjM3My4xNi4zNzMuOTdoLjY0NXMuMTUtMS4zMzYtMS4wMDQtMS41OTZ2LTEuMTYzYzEuMTg1LS4yNDUgMS4wMzMtMS42MDIgMS4wMzMtMS42MDJhLjA4Ny4wODcgMCAwIDAgLjA4OC0uMDg1di0uMDU0YS4wODYuMDg2IDAgMCAwLS4wODgtLjA4NW0tLjcyMy4yMjRoLjA3OWMwIC44MTItLjI4Ljk0Ny0uMzc0Ljk3YS4wMjQuMDI0IDAgMCAxLS4wMy0uMDIzdi0uMjU4YzAtLjE0My0uMDk1LS4yMjEtLjE4OS0uMjY0YS40Ni40NiAwIDAgMC0uMzc4IDBjLS4wOTQuMDQzLS4xODkuMTIxLS4xODkuMjY0di4yNThjMCAuMDE1LS4wMTUuMDI2LS4wMy4wMjMtLjA5NC0uMDI0LS4zNzMtLjE2LS4zNzMtLjk3di0uMjI0YzAtLjgxMS4yOC0uOTQ3LjM3My0uOTdhLjAyNC4wMjQgMCAwIDEgLjAzLjAyNHYuMjU4YzAgLjE0My4wOTUuMjIuMTkuMjYzYS40Ni40NiAwIDAgMCAuMzc3IDBjLjA5NC0uMDQyLjE4OS0uMTIuMTg5LS4yNjN2LS4yNThjMC0uMDE2LjAxNS0uMDI3LjAzLS4wMjMuMDk0LjAyMy4zNzQuMTYuMzc0Ljk3aC0uMDhhLjA4Ny4wODcgMCAwIDAtLjA4Ny4wODR2LjA1NGMwIC4wNDcuMDQuMDg1LjA4OC4wODUiLz48L2c+PGRlZnM+PGNsaXBQYXRoIGlkPSJiZXJhY2hhaW5fX2EiPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0wIDBoMjR2MjRIMHoiLz48L2NsaXBQYXRoPjwvZGVmcz48L3N2Zz4='],
      // monad
      ['143 10143', '#6e46de', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjbW9uYWRfX2EpIj48cGF0aCBmaWxsPSIjODM2RUY5IiBkPSJNMjQgMEgwdjI0aDI0eiIvPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0xMiA0Yy0yLjMxIDAtOCA1LjY5LTggOHM1LjY5IDggOCA4IDgtNS42OSA4LTgtNS42OS04LTgtOG0tMS4yNDcgMTIuNTc1Yy0uOTc0LS4yNjYtMy41OTMtNC44NDctMy4zMjgtNS44MjJzNC44NDgtMy41OTMgNS44MjItMy4zMjggMy41OTMgNC44NDcgMy4zMjggNS44MjItNC44NDcgMy41OTMtNS44MjIgMy4zMjgiLz48L2c+PGRlZnM+PGNsaXBQYXRoIGlkPSJtb25hZF9fYSI+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTAgMGgyNHYyNEgweiIvPjwvY2xpcFBhdGg+PC9kZWZzPjwvc3ZnPg=='],
      // hyper-evm
      ['999', '#67ebcd', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjaHlwZXItZXZtX19hKSI+PHBhdGggZmlsbD0iIzA3MjcyMyIgZD0iTTI0IDBIMHYyNGgyNHoiLz48cGF0aCBmaWxsPSIjNTBEMkMxIiBkPSJNMjAgMTEuOTQyYTkgOSAwIDAgMS0uOCAzLjc5NWMtLjc3MiAxLjcyLTIuNjIgMy4xMjctNC4zMDkgMS42My0xLjM3Ny0xLjIyLTEuNjMyLTMuNjk4LTMuNjk1LTQuMDYtMi43MjktLjMzMy0yLjc5NSAyLjg1NC00LjU3OCAzLjIxNC0xLjk4Ny40MDctMi42NDYtMi45Ni0yLjYxNy00LjQ4OC4wMy0xLjUyOS40MzMtMy42NzggMi4xNi0zLjY3OCAxLjk4NyAwIDIuMTIxIDMuMDMxIDQuNjQ0IDIuODY3IDIuNDk4LS4xNzIgMi41NDItMy4zMjUgNC4xNzQtNC42NzUgMS40MDgtMS4xNjYgMy4wNjUtLjMxMSAzLjg5NCAxLjA5My43NjkgMS4yOTggMS4xMDcgMi44MjIgMS4xMjQgNC4zMDJ6Ii8+PC9nPjxkZWZzPjxjbGlwUGF0aCBpZD0iaHlwZXItZXZtX19hIj48cGF0aCBmaWxsPSIjZmZmIiBkPSJNMCAwaDI0djI0SDB6Ii8+PC9jbGlwUGF0aD48L2RlZnM+PC9zdmc+'],
      // katana
      ['747474 737373', '#ffdf45', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgja2F0YW5hX19hKSI+PHBhdGggZmlsbD0idXJsKCNrYXRhbmFfX2IpIiBkPSJNMCAwaDI0djI0SDB6Ii8+PHBhdGggZmlsbD0iI0Y2RkYwRCIgZD0iTTEwLjc5MiA5LjU3NSAxMy45ODYgNGgzLjE5NmwtMi4zOTcgNy45OEgxMi40MWw2LjM5IDMuMTkyTDE1LjU4NCAyMGwtNC43OTItNS42MTJ2My45NzZINS4ybDEuOTE3LTYuMzg0SDUuMkw3LjU5NiA0aDMuMTk2eiIvPjwvZz48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImthdGFuYV9fYiIgeDE9IjEyIiB4Mj0iMTIiIHkxPSIwIiB5Mj0iMjQiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIj48c3RvcCBvZmZzZXQ9Ii4wOSIgc3RvcC1jb2xvcj0iIzEwMTYzMSIvPjxzdG9wIG9mZnNldD0iLjU1OCIgc3RvcC1jb2xvcj0iIzA0NDFCMiIvPjxzdG9wIG9mZnNldD0iLjgxNCIgc3RvcC1jb2xvcj0iIzAxOUVFRCIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI0M1RUFGQyIvPjwvbGluZWFyR3JhZGllbnQ+PGNsaXBQYXRoIGlkPSJrYXRhbmFfX2EiPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0wIDBoMjR2MjRIMHoiLz48L2NsaXBQYXRoPjwvZGVmcz48L3N2Zz4='],
      // sei-network
      ['1329 1328', '#ae2435', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjc2VpLW5ldHdvcmtfX2EpIj48cGF0aCBmaWxsPSJ1cmwoI3NlaS1uZXR3b3JrX19iKSIgZD0iTTI0IDBIMHYyNGgyNHoiLz48cGF0aCBmaWxsPSIjZmZmIiBkPSJNMTguNzk4IDE2LjJhNy45NSA3Ljk1IDAgMCAwLS41NS05LjE4NWMtLjQuMDk5LS42NTUuMzI0LTEuMDY1LjY4YTEgMSAwIDAgMC0uMTEuMDk5IDMuMzUgMy4zNSAwIDAgMS0yLjM0Ljk2Yy0uNTMzIDAtLjk0OC0uMS0xLjMwOS0uMjc2LS4zMDktLjE2LS41MzgtLjM3LS42OTQtLjUxbC0uMDM1LS4wMzRjLS4xNjUtLjE1LS4yNy0uMjM1LS40Mi0uM2EyIDIgMCAwIDAtLjgtLjEzYy0uNTcgMC0xLjE1OC4yNy0xLjcwOS42OS0uNDUuMzQ2LS44NDQuNzYtMS4xNyAxLjIyNEw3LjM0OSA4LjU5YTcgNyAwIDAgMSAxLjUwNC0xLjU4NSA0LjQgNC40IDAgMCAxIDIuNjI0LS45OTljLjU4IDAgMS4wMzQuMDkgMS40MTQuMjZzLjYzNS40LjgxNC41NmMuMTkuMTc1LjI4LjI1LjQuMzE1LjExLjA1NC4yODYuMTE0LjYzLjExNC42IDAgLjkzLS4yMyAxLjM0OS0uNmwuMTMtLjEwOXEuNDE2LS4zODUuOTA2LS42NzVhOC4wMTEgOC4wMTEgMCAwIDAtMTMuMDk1IDUuMTczIDMuOSAzLjkgMCAwIDEgMS40NDUtLjI5Yy43OS0uMDE2IDEuNTU4LjI1IDIuMTcuNzQ5bC4wMTkuMDE1Yy4yMjUuMTYuMzc5LjI3LjU2OS4zNS4xNzUuMDc1LjQuMTM1Ljc1LjEzNS41ODUgMCAuOTY0LS4yNyAxLjU0LS43MTVsLjAzNC0uMDNjLjU1LS40MjkgMS4yOTQtMS4wMDQgMi40MjktMS4wMDQuOTM0IDAgMS44NjUuNDg1IDIuNTc4Ljk3NS42MzYuNDQgMS4yMi45NTIgMS43NCAxLjUyNGwtMS4xMjQgMWE4LjYgOC42IDAgMCAwLTEuNDctMS4yOWMtLjY1LS40NDQtMS4yNTktLjcxLTEuNzI0LS43MS0uNTkgMC0uOTY5LjI3LTEuNTQ0LjcxNGwtLjAzNS4wM2MtLjU1LjQzMS0xLjI5NCAxLjAwNi0yLjQyOSAxLjAwNi0uNTM1IDAtLjk2NC0uMS0xLjMzNC0uMjU2LS4zNS0uMTUtLjYyNS0uMzUtLjg0LS41bC0uMDE1LS4wMWEzIDMgMCAwIDAtLjU3LS4zNDkgMS45IDEuOSAwIDAgMC0uNzUtLjEzNWMtLjU3NCAwLTEuMDc4LjIzNS0xLjQ2My41MWE3LjkzIDcuOTMgMCAwIDAgMS43NjkgNC4yOTggOSA5IDAgMCAxIC45MjUtLjg1Yy42NTgtLjUzNSAxLjUxOC0xLjA3NSAyLjQyMy0xLjIuNTc1LS4wODQgMS4wNiAwIDEuNDg0LjE4LjQwNS4xOC43Mi40NC45Ni42NWwuMDU1LjA1Yy40OS40Mi43MS42MSAxLjExNC42MS40NjUgMCAuNzg1LS4yMTUgMS4yNS0uNTg0bC4wOS0uMDc2Yy40MjUtLjMzNSAxLjA0OS0uODQgMS45MTgtLjg0LjM4NSAwIC43NzUuMTExIDEuMTE1LjI0NS4zNS4xMzUuNy4zMjUgMS4wMy41Mi4yMy4xNC40Ni4yOS42Ny40NHptLS45MSAxLjE5OWE3IDcgMCAwIDAtLjU0LS4zNSA1IDUgMCAwIDAtLjgtLjQxIDEuNiAxLjYgMCAwIDAtLjU2NC0uMTRjLS4zMTUgMC0uNTQuMTY1LTEuMDY1LjU4NS0uNDc0LjM4LTEuMTU0LjkxNi0yLjE4OS45MTYtLjk5IDAtMS42MjQtLjU2LTIuMDM5LS45M2wtLjExNC0uMWMtLjIyNS0uMTk1LS40LS4zMjUtLjU4MS0uNGExLjE3IDEuMTcgMCAwIDAtLjY3LS4wOGMtLjQ5OC4wNzUtMS4wOTkuNDEtMS42OTQuODg0cS0uNDIzLjM1NC0uODA5Ljc1YTggOCAwIDAgMCA1LjE1MyAxLjg3NCA4IDggMCAwIDAgNS45MTItMi42Ii8+PC9nPjxkZWZzPjxsaW5lYXJHcmFkaWVudCBpZD0ic2VpLW5ldHdvcmtfX2IiIHgxPSIxMS45NzYiIHgyPSIxMS45NzYiIHkxPSI0LjAwNiIgeTI9IjE5Ljk5OCIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiPjxzdG9wIHN0b3AtY29sb3I9IiM5MDMwNUMiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNERjNDNDEiLz48L2xpbmVhckdyYWRpZW50PjxjbGlwUGF0aCBpZD0ic2VpLW5ldHdvcmtfX2EiPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0wIDBoMjR2MjRIMHoiLz48L2NsaXBQYXRoPjwvZGVmcz48L3N2Zz4='],
      // stable
      ['988 2201', '#185e47', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjc3RhYmxlX19hKSI+PHBhdGggZmlsbD0idXJsKCNzdGFibGVfX2IpIiBkPSJNMjQgMEgwdjI0aDI0eiIvPjxwYXRoIGZpbGw9IiNFOEZCRjciIGQ9Ik0xMS45OSAxMi43MzRjLjY2LS40IDEuNjAyLS45NTQgMi4zNDItLjk1NCAxLjE4NiAwIDIuMTc2LjgzOSAyLjE3NiAyLjQzMyAwIDIuNTQzLTMuMDIyIDQuODg3LTcuMjk0IDMuODY2YS4wMjMuMDIzIDAgMCAwLS4wMjguMDIxdjEuMzc1cTAgLjAxNi4wMTUuMDIxYTggOCAwIDAgMCAxLjg1Ni40NDljNS4wMDQuNTg4IDkuMzI4LTMuNTg3IDguOTE2LTguNjA5YTcuODUgNy44NSAwIDAgMC0xLjM5MS0zLjg4NGMtLjAwNi0uMDA5LS4wMTctLjAxNC0uMDMxLS4wMDZsLTYuNTU3IDMuNzljLS43NDUuNDI1LTEuNjAyLjk1Ny0yLjM0MS45NTctMS4xODUgMC0yLjE3Ni0uODQtMi4xNzYtMi40MzMgMC0yLjU0MyAzLjAyMy00Ljg4NyA3LjI5NC0zLjg2NmEuMDIyLjAyMiAwIDAgMCAuMDI4LS4wMjJWNC41MmEuMDIuMDIgMCAwIDAtLjAxNC0uMDIxIDggOCAwIDAgMC05LjM4OCAxMi4wMTljLjAwNy4wMS4wMi4wMTIuMDMuMDA3eiIvPjwvZz48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9InN0YWJsZV9fYiIgeDE9IjI0IiB4Mj0iMCIgeTE9IjAiIHkyPSIyNCIgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiPjxzdG9wIHN0b3AtY29sb3I9IiMwMTFGMUUiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwNDQwMzAiLz48L2xpbmVhckdyYWRpZW50PjxjbGlwUGF0aCBpZD0ic3RhYmxlX19hIj48cGF0aCBmaWxsPSIjZmZmIiBkPSJNMCAwaDI0djI0SDB6Ii8+PC9jbGlwUGF0aD48L2RlZnM+PC9zdmc+'],
      // plasma
      ['9745 9746', '#00645a', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjcGxhc21hX19hKSI+PHBhdGggZmlsbD0iIzE2MkYyOSIgZD0iTTI0IDBIMHYyNGgyNHoiLz48cGF0aCBmaWxsPSIjZmZmIiBkPSJtMjAgMTIuMDQzLS4wMDMuMjQzaC0zLjg5MnYtLjE3N0gxMi4zNmwuMDAyLS4xMS0uMDAyLS4xMWgzLjc0NnYtLjE3NmgzLjg4N3EuMDA3LjE2NS4wMDcuMzNtLTcuNzA2LS43OTggMy42NjUtLjQ1MS4wMjMuMTc2IDMuODctLjQ3NmE4IDggMCAwIDAtLjEzMS0uNTYybC0zLjgxLjQ2OS4wMjIuMTc2LTMuNjgzLjQ1M3EuMDI2LjEwOC4wNDQuMjE3em0tLjE5LS43MSAzLjUwMi0uODc1LjA0My4xNzIgMy43MTctLjkyOGE5IDkgMCAwIDAtLjI0Ny0uNTNsLTMuNjA4LjkwMi4wNDMuMTcxLTMuNTMyLjg4M3EuMDQzLjEwMy4wODEuMjA3em0tLjMxMS0uNjY0IDMuMjc0LTEuMjM2LjA2My4xNjYgMy40NjQtMS4zMDlhOCA4IDAgMCAwLS4zNTUtLjQ4bC0zLjMxMiAxLjI1MS4wNjMuMTY2LTMuMzE1IDEuMjUxcS4wNjEuMDk0LjExOC4xOTFtLS40My0uNjE0IDIuODkyLTEuNTA3LjA4MS4xNTcgMy4xOTgtMS42NjdhOCA4IDAgMCAwLS40NTctLjQxTDE0LjA3IDcuMzk4bC4wOC4xNTgtMi45NCAxLjUzM3EuMDc3LjA4My4xNS4xN3ptLS42OTgtLjY2MyAyLjYxOS0xLjY2NS4wOTUuMTUgMi44OS0xLjgzOGE4IDggMCAwIDAtLjU1OS0uMzI0bC0yLjYzOCAxLjY3Ny4wOTUuMTUtMi42OTQgMS43MTNxLjA5OS4wNjYuMTkzLjEzN20tLjYxOS0uMzg3IDIuMTk1LTEuOC4xMTIuMTM4IDIuNDcyLTIuMDI4YTggOCAwIDAgMC0uNjQzLS4yMTVMMTEuOTkgNi4xMDFsLjExMi4xMzctMi4yNzUgMS44NjVxLjExMi4wNDkuMjIuMTA0bS0uODE5LS4zMTggMS43MzQtMS43MjYuMTI0LjEyNiAyLjIwMi0yLjE5YTggOCAwIDAgMC0uNzI2LS4wODZsLTEuODc5IDEuODY5LjEyNC4xMjUtMS44MyAxLjgyMnEuMTI2LjAyNS4yNTEuMDZtLS45NTgtLjE0NSAxLjM4LTEuNjc2LjEzNy4xMTNMMTEuNTg4IDRxLS40MTEuMDItLjgxLjA3OUw5LjM0NiA1LjgxNmwuMTM3LjExMi0xLjQ5NyAxLjgxNWE1IDUgMCAwIDEgLjI4NCAwbS0uODI5LjA1IDEuMDY1LTEuNjQ4LjE0OS4wOTZMOS45NCA0LjI1cS0uNDQyLjExNi0uODYyLjI3N0w4LjE3MyA1LjkzbC4xNDguMDk2LTEuMTggMS44MjdhNCA0IDAgMCAxIC4zLS4wNm0tLjkyLjI1Ni43NjYtMS40MzYuMTU1LjA4NCAxLjAxNC0xLjlhOCA4IDAgMCAwLS45MzcuNTM4bC0uNTgzIDEuMDkyLjE1Ny4wODMtLjkwMiAxLjY5cS4xNi0uMDgyLjMzLS4xNXptLS42Ni4zMzcuMzI1LS45MjUuMTY3LjA2LjYzMy0xLjc5N2E4IDggMCAwIDAtLjkwMi44MzRsLS4yNzIuNzcyLjE2Ny4wNi0uNDI2IDEuMjFxLjE0OS0uMTE0LjMwNy0uMjEzem0tLjgxMi42NjIuMTQzLS42NzIuMTczLjAzNy4yOS0xLjM1NGE4IDggMCAwIDAtLjgwNiAxLjI0MmwuMTI5LjAyOC0uMjY0IDEuMTEzcS4xNTUtLjIwNy4zMzUtLjM5NG0tLjU5Ny43ODV2LS44OWMtLjIxNi41Ny0uMzY5IDEuMjc3LS40NTEgMS45NzEuMS0uMzg0LjI1NC0uNzQ3LjQ1LTEuMDhtLS40NDUgMy4yNzFxLjEyOC44OTEuNDM5IDEuNzA3di0uNjU3YTQuMyA0LjMgMCAwIDEtLjQ0LTEuMDVtLjczNCAxLjQ5LjIzMSAxLjA3NS0uMTI5LjAyOHEuMzQ4LjY2LjgwNiAxLjI0MmwtLjI5LTEuMzU0LS4xNzMuMDM3LS4xNDYtLjY4YTQgNCAwIDAgMS0uMjk5LS4zNXptLjgwMy43OTkuNDMgMS4yMTctLjE2OC4wNTkuMjczLjc3M3EuNDE5LjQ1LjkwMS44MzNsLS42MzMtMS43OTYtLjE2Ni4wNTktLjMyNy0uOTNhNSA1IDAgMCAxLS4zMDgtLjIxM3ptLjY0LjQwMi45MDQgMS42OTQtLjE1Ny4wODQuNTgzIDEuMDkxcS40NS4zLjkzOC41MzhsLTEuMDE0LTEuOS0uMTU3LjA4NC0uNzY4LTEuNDRhNCA0IDAgMCAxLS4zMy0uMTV6bS45NTEuMzUgMS4xODEgMS44MjgtLjE0OC4wOTcuOTA2IDEuNDAzcS40Mi4xNjIuODYyLjI3N2wtMS4yODctMS45OTMtLjE0OS4wOTYtMS4wNjYtMS42NWE0IDQgMCAwIDEtLjMtLjA2em0uODQ0LjExMSAxLjQ5NyAxLjgxNS0uMTM3LjExMiAxLjQzNCAxLjczN3EuMzk4LjA2LjgwOS4wNzlsLTEuOC0yLjE4Mi0uMTM3LjExMi0xLjM4Mi0xLjY3NXEtLjA3NS4wMDItLjE1Mi4wMDItLjA2NyAwLS4xMzMtLjAwMnptLjk5My0uMDg1IDEuODMgMS44Mi0uMTI0LjEyNSAxLjg3OCAxLjg3cS4zNjktLjAyOS43MjctLjA4OGwtMi4yMDItMi4xOS0uMTI1LjEyNy0xLjczMy0xLjcyNWE0IDQgMCAwIDEtLjI1MS4wNm0uODUzLS4yNzMgMi4yNzIgMS44NjUtLjExMi4xMzYgMi4xOTIgMS43OTlxLjMyOC0uMDk1LjY0My0uMjE1bC0yLjQ3Mi0yLjAyNy0uMTEzLjEzNi0yLjE5Mi0xLjc5OGE0IDQgMCAwIDEtLjIyLjEwNHptLjY0NC0uMzU0IDIuNjkgMS43MTEtLjA5NC4xNSAyLjYzOCAxLjY3N3EuMjg3LS4xNTIuNTU5LS4zMjRsLTIuODktMS44MzgtLjA5NS4xNS0yLjYxNS0xLjY2M2E1IDUgMCAwIDEtLjE5NC4xMzh6bS43NDItLjYzIDIuOTM3IDEuNTMtLjA4MS4xNTggMy4wMDYgMS41NjZhOCA4IDAgMCAwIC40NTgtLjQwOWwtMy4xOTktMS42NjctLjA4LjE1Ny0yLjg5LTEuNTA1YTQgNCAwIDAgMS0uMTUuMTd6bS40NjQtLjU5NCAzLjMxIDEuMjUtLjA2My4xNjYgMy4zMTIgMS4yNXEuMTg1LS4yMzMuMzU2LS40OEwxNS4xMjQgMTUuMmwtLjA2My4xNjYtMy4yNy0xLjIzNWE0IDQgMCAwIDEtLjExNy4xOTFtLjM0Ny0uNjQ5IDMuNTI2Ljg4LS4wNDMuMTcyIDMuNjA4LjkwMnEuMTM1LS4yNi4yNDgtLjUzbC0zLjcxNy0uOTI4LS4wNDMuMTcyLTMuNDk4LS44NzRxLS4wMzkuMTA0LS4wODEuMjA2bS4yMy0uNyAzLjY3Ni40NTItLjAyMi4xNzYgMy44MS40N3EuMDc2LS4yOC4xMy0uNTYybC0zLjg3LS40NzctLjAyMS4xNzYtMy42Ni0uNDVhNCA0IDAgMCAxLS4wNDQuMjE2Ii8+PC9nPjxkZWZzPjxjbGlwUGF0aCBpZD0icGxhc21hX19hIj48cGF0aCBmaWxsPSIjZmZmIiBkPSJNMCAwaDI0djI0SDB6Ii8+PC9jbGlwUGF0aD48L2RlZnM+PC9zdmc+'],
      // mega-eth
      ['4326 6343', '#35303c', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjbWVnYS1ldGhfX2EpIj48cGF0aCBmaWxsPSIjZmZmIiBkPSJNMjQgMEgwdjI0aDI0eiIvPjxwYXRoIGZpbGw9IiMzMDJDMkQiIGZpbGwtcnVsZT0iZXZlbm9kZCIgZD0ibTExLjg2NCAzLS4zOTIuMDAzLS4zODguMDM0LS4zMS4wNDMtLjM2OC4wNTctLjM4My4wNzgtLjMzOC4wOS0uMzEuMDk3LS4zNzUuMTEtLjM4MS4xNDktLjM4OC4xNS0uNzYyLjQyOC0uODE4LjUzNC0uNjkuNTQ5LS42My42Ni0uMzk0LjQ1NC0uMzYxLjQ5Ni0uMzYyLjU4LS4yODQuNTMtLjIxOC40OS0uMTkuNDUtLjE0LjQ5LS4xMjQuNDg5LS4wODYuNDU2LS4wODguNDk5LS4wNi42NzgtLjAyNC41NzcuMDMuNDk5LjA2LjU3NS4wODcuNTExLjExOC41Mi4xNzcuNTM4LjE2NS40NTUuMTU4LjQwMi4xNzQuNDI4LjI2Mi40NDMuMjk1LjQ4NS4yODMuMzkzLjMuMzYyLjQ4LjUyNC40Mi40MDUuNDUzLjQwNS41MDUuMzcuNTMzLjMyMy40NDQuMjQuNTAzLjIzMi41MjkuMjA0LjYxLjIuNi4xMzUuNjM5LjEwMy42MTcuMDY0LjY0MS4wMTMuNjEtLjAwOC41ODItLjA3LjYwNC0uMDk4LjYxLS4xNzQuNTUzLS4xODguNDk3LS4xODUuNDgxLS4yMjEuNDY1LS4yNDIuMzk0LS4yMzUuNDEyLS4zMDUuMzYyLS4yOTUuMzUtLjMwNS4zNzUtLjM0Mi4zMjItLjM0Ni4zMjMtLjM2OC4yNTItLjMyNC4yODMtLjM4My40NjgtLjgyNS4zNDctLjc3LjI4LS44MS4xMS0uNDQyLjA4LS40MTYuMDcyLS40OS4wNTMtLjQyOS4wMjUtLjQ1Ny4wMDctLjUxOC0uMDQtLjUxNi0uMDU3LS40NTQtLjA5LS41MjQtLjA4Ny0uNDQxLS4xMzctLjUwOC0uMTgyLS41Ny0uMTUtLjMzLS4xMzMtLjI3Mi0uMTY2LS4zNDctLjE3LS4zMTUtLjIwNy0uMzQ4LS4yNTgtLjM3NC0uMjA3LS4yOTYtLjI3Ni0uMzItLjMzMi0uMzg3LS4zMjYtLjMyNS0uMzctLjMxNy0uNDA2LS4zMi0uMzM3LS4yMzgtLjQzLS4yNzMtLjQwNi0uMjMtLjQ2LS4yNDMtLjM4Mi0uMTY3LS4zNDEtLjEyMi0uMzkyLS4xMDQtLjM3My0uMTE1LS42NjgtLjE1Ni0uMzktLjA1Ny0uNDQtLjA1Mi0uNDM2LS4wMjYtLjQyNS0uMDA0LjAxLjcxLjAxLjY4LjUwNi4wMTguNTQzLjAzNy42NjguMTExLjMyNi4wOC4zMjcuMDkyLjMxNC4xMS4yNTQuMTA1LjMwNy4xMjYuMzAxLjEzMy4zMDcuMTcyLjMxOS4yMDIuMjguMjA5LjMxNi4yMzMuMjc3LjIwNS4yMzUuMjIxLjQ0LjQ2NS4yMTguMjc5LjI1NS4zMTcuMi4yNzMuMTk2LjI4OS4yOTQuNTc0LjI3LjYwNi4yMDcuNjI3LjE2LjU5Ny4wNzIuNjI2LjA0Ny41NTEuMDA4LjU4NC0uMDE5LjU2LS4wODIuNTI1LS4xMTEuNDc4LS4xMTUuNDQtLjEzLjM5Mi0uMzM4LjgxOC0uNDI4LjcxLS40OS43MDEtLjU1LjU4OC0uNjE3LjUyOC0uNy41MDMtLjY2NC4zNjQtLjQzMy4yLS42NDYuMjQtLjU4Mi4xNDctLjcyNC4xMzQtLjQ3Ny4wNGgtLjQ0bC0uMzk1LjAwNS0uNDMzLS4wMjktLjMzNS0uMDU3LS40LS4wNjUtLjM4Ni0uMDc2LS40MzMtLjEzMi0uMzYtLjEzNi0uMzY2LS4xNC0uNTkzLS4zMTUtLjU1Mi0uMzU1TDcuMzI1IDE4bC0uNDYyLS4zODktLjQ5NS0uNDg4LS40MDItLjQ5LS4zMTctLjQ2LS4zMDMtLjUwNC0uMjg3LS41NDMtLjIxOC0uNTg4LS4xOS0uNTYtLjEyLS41OTgtLjA4Mi0uNjE3LS4wNC0uNjE1LS4wMS0uMzM3LjAyNi0uMzQ0LjA0My0uNDA4LjA2My0uNDAyLjA5NC0uNDY1LjEzOC0uNTU5LjE1Ni0uNDUxLjE5Ni0uNDE2LjIwOC0uNDEuMjQyLS40MzYuNDMyLS41OTQuNDY3LS41NTUuNTczLS41NC41MjktLjQ0Mi42NzctLjQxMy42OTItLjM3LjYyMi0uMjIuNTI4LS4xNi40OTgtLjExNC40MzYtLjA3NC40NzktLjAyNy40NDktLjAxNy0uMDItMS4zOTF6IiBjbGlwLXJ1bGU9ImV2ZW5vZGQiLz48cGF0aCBmaWxsPSIjMzAyQzJEIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik04LjEyNSA2LjcwNWgyLjIzbDEuNjkzIDQuODcgMS42NjYtNC44ODNoMi4xOTNsLjAzIDguMDE1LS4xOTEtLjE0NC0uMTg4LS4xMTktLjE3Mi0uMDkyLS4xNzctLjA5Ni0uMTY1LS4wODMtLjE5LS4wODUtLjE2NS0uMDY5LS4yMjMtLjA4NC0uMDM0LTUuMjE0LTEuNzIgNC44MS0uMTYzLS4wMjgtLjE2NS0uMDE2LS4xNzEtLjAwM2gtLjE3N2wtLjE0Mi4wMDctLjE4NC4wMTMtLjE4MS4wMTctLjE2Ni4wMjgtMS43MjUtNC43NzUtLjAwNCA1LjE2NS0uMjQ5LjA5Mi0uMTY1LjA3Ni0uMjAxLjEwOC0uMTY4LjEtLjE3Mi4xLS4xMzUuMDg0LS4xNDQuMDg5LS4xMi4wODMtLjE2LjEyOC4wMDMtOC4wOTQiIGNsaXAtcnVsZT0iZXZlbm9kZCIvPjxwYXRoIGZpbGw9IiMzMDJDMkQiIGQ9Ik0xMS4yMiAxNS45MjVhLjguOCAwIDAgMS0uMDUxLjI5MS44LjggMCAwIDEtLjE0Ny4yNTUuODQ4Ljg0OCAwIDEgMS0uNzk2LTEuMzgyLjguOCAwIDAgMSAuMjk1IDAgLjkuOSAwIDAgMSAuMjc3LjEuOC44IDAgMCAxIC4yMjQuMTkuOC44IDAgMCAxIC4xNDYuMjU2cS4wMjYuMDcuMDQuMTQyYy4wMDcuMDQ5LjAxLjEyMy4wMTEuMTQ4LjAwMy4wMjQuMDAzLS4wMjUgMCAwbTMuMjk5LjAxMmEuOC44IDAgMCAxLS4wNTEuMjkxLjguOCAwIDAgMS0uMTQ3LjI1NS44NDguODQ4IDAgMSAxLS43OTYtMS4zODIuOC44IDAgMCAxIC4yOTUgMCAuOS45IDAgMCAxIC4yNzcuMS44LjggMCAwIDEgLjIyNC4xOS44LjggMCAwIDEgLjE0Ni4yNTZxLjAyNi4wNy4wNC4xNDJjLjAwOC4wNS4wMS4xMjQuMDEyLjE0OHMuMDAyLS4wMjQgMCAwIi8+PC9nPjxkZWZzPjxjbGlwUGF0aCBpZD0ibWVnYS1ldGhfX2EiPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0wIDBoMjR2MjRIMHoiLz48L2NsaXBQYXRoPjwvZGVmcz48L3N2Zz4='],
      // robinhood
      ['4663', '#c3f53c', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjcm9iaW5ob29kX19hKSI+PHBhdGggZmlsbD0iI0NGMCIgZD0iTTI0IDBIMHYyNGgyNHoiLz48cGF0aCBmaWxsPSIjMUMxODBEIiBkPSJNNS41OTcgMjBoLjM3Yy4wNjcgMCAuMTM0LS4wMzIuMTU3LS4wODZDOC45MTggMTMuMTMgMTEuOTU4IDkuNzcgMTMuODY2IDcuNzZjLjA3OC0uMDg2LjA0NS0uMTUtLjA2OC0uMTVoLTMuNDFhLjQuNCAwIDAgMC0uMzE1LjE1bC0yLjQ0NiAyLjg4OWMtLjM1OS40MjgtLjQ0OC44MjQtLjQ0OCAxLjM5djIuOTU0Yy0uNzk3IDIuMTMtMS4zMDIgMy41NzQtMS42NzIgNC44OC0uMDIzLjA4My4wMTEuMTI4LjA5LjEyOE0xNy45MDUgNC40M2MtLjUyNy0uNTM0LTIuOTA2LS41NTUtNC4wMDYtLjE0OWEyLjIgMi4yIDAgMCAwLS41NS4zMSAyOCAyOCAwIDAgMC0yLjMyMiAyLjEyYy0uMDc5LjA3NC0uMDQ1LjE0OS4wNjcuMTQ5aDMuNzgyYy4zNDcgMCAuNTUuMTkzLjU1LjUyNHY0LjA2NmMwIC4xMDcuMDkuMTQuMTU2LjA0M2wyLjI3OC0yLjgzNWMuMzctLjQ2LjQ4My0uNi41ODQtMS4yNDIuMTM0LS45NDEuMDU2LTIuMzg2LS41NC0yLjk4NW0tNC44OCAxMC43ODcgMS41NTktMi40NWEuNC40IDAgMCAwIC4wNDUtLjE5M1Y4LjQ4NmMwLS4xMDctLjA3OS0uMTUtLjE1Ny0uMDY0LTIuMzQ1IDIuNDkzLTQuMTc0IDUuMTE1LTUuODY4IDguMjcyLS4wNDMuMDc5LjAxLjE1LjExMi4xMTdsMy41LTEuMDI3Yy4zOTUtLjExNi42MTgtLjI2OC44MDgtLjU2NyIvPjwvZz48ZGVmcz48Y2xpcFBhdGggaWQ9InJvYmluaG9vZF9fYSI+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTAgMGgyNHYyNEgweiIvPjwvY2xpcFBhdGg+PC9kZWZzPjwvc3ZnPg=='],
      // arc
      ['5042', '#1849b8', 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgZmlsbD0ibm9uZSIgdmlld0JveD0iMCAwIDI0IDI0IiBjbGFzcz0id2ViM2ljb25zIj48ZyBjbGlwLXBhdGg9InVybCgjYXJjX19hKSI+PHBhdGggZmlsbD0idXJsKCNhcmNfX2IpIiBkPSJNMjQgMEgwdjI0aDI0eiIvPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik00LjUgMTkuOTk5Yy4xMy0zLjkxNy43OTQtNy41NzIgMS45MDQtMTAuNDE1QzcuODEgNS45ODQgOS44NDUgNCAxMi4xMzQgNHM0LjMyNCAxLjk4MyA1LjczIDUuNTg1Yy43MzEgMS44NzIgMS4yNyA0LjA5OCAxLjU4OCA2LjUycS4wNDIuMzI0LjA3OC42NTQuMDEzLjAyMS4wMTEuMDM3cy4xODcgMS4xNy4yMjcgMy4yMDRoLS4wMmMtLjI3OS0uMjI5LTMuNTU2LTIuODA0LTguOTg5LTIuMDU4LjA4Mi0uOTIuMTk1LTEuODE0LjM0LTIuNjcxbC4wMjQtLjEzYTIxLjggMjEuOCAwIDAgMSA1LjQyNi41MDhsLS4wMTUtLjEwM2MtLjI5NC0xLjgzLS43MjgtMy41MDYtMS4yODctNC45MzktLjkxNS0yLjM0Mi0yLjEwOC0zLjc5Ny0zLjExNC0zLjc5N1M5LjkzNCA4LjI2NSA5LjAyIDEwLjYwN2EyMCAyMCAwIDAgMC0uNjA0IDEuODA4IDI3IDI3IDAgMCAwLS42MzggMi44NTZBMzYgMzYgMCAwIDAgNy4zMTEgMjBINC41eiIvPjwvZz48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImFyY19fYiIgeDE9IjEyIiB4Mj0iMTIiIHkxPSIwIiB5Mj0iMjQiIGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIj48c3RvcCBzdG9wLWNvbG9yPSIjMTgyNjgwIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjODQyRDU2Ii8+PC9saW5lYXJHcmFkaWVudD48Y2xpcFBhdGggaWQ9ImFyY19fYSI+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTAgMGgyNHYyNEgweiIvPjwvY2xpcFBhdGg+PC9kZWZzPjwvc3ZnPg=='],
    ]) for (const id of ids.split(' ')) badges[id] = [color, src]
    return {
      name: 'evmscan',
      inject: ['slots', 'locale'],
      apply(ctx) {
        locale = ctx.locale
        try {
          const saved = window.localStorage?.getItem(languageKey)
          if (saved === 'en' || saved === 'zh') preference = saved
        } catch {
          /* Session-only preference. */
        }
        if (locale?.register && locale.bind) {
          ctx.effect(
            () => locale.register('evmscan', { zh: dictionary(0), en: dictionary(1) }),
            'EVMScan translations',
          )
          translateHost = locale.bind('evmscan')
        }
        ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: 'evmscan' }, Panel))
        ctx.slots.inject('sidebar.panellist', () =>
          ctx.slots.register(
            { name: 'sidebar.panellist', id: 'evmscan', label: 'DSH EVMScan', order: 38 },
            () =>
              h(
                'svg',
                {
                  width: 18,
                  height: 18,
                  viewBox: '0 0 24 24',
                  fill: 'none',
                  stroke: 'currentColor',
                  strokeWidth: 2,
                  strokeLinecap: 'round',
                  'aria-hidden': true,
                },
                h('circle', { cx: 10.5, cy: 10.5, r: 8 }),
                h('path', { d: 'M16.2 16.2 22 22M7 13v-2m3.5 2V9m3.5 4V7' }),
              ),
          ),
        )

        ctx.slots.inject('tool.call.toolview', () =>
          ctx.slots.register({ name: 'tool.call.toolview', key: 'evmscan_lookup' }, Card),
        )
      },
    }
  },
})
