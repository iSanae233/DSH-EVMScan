import React from 'react'
import { createRoot } from 'react-dom/client'

const slots = {}
let active = 'en'
const subscribers = new Set()
window.setLocale = (value) => {
  active = value
  subscribers.forEach((fn) => fn())
}
const locale = {
  getSnapshot: () => ({ active }),
  subscribe(fn) {
    subscribers.add(fn)
    return () => subscribers.delete(fn)
  },
  register(ns, dict) {
    this[ns] = dict
    return () => delete this[ns]
  },
  bind(ns) {
    return (key) => this[ns][active][key]
  },
}
window.__ModuleLoader__ = {
  load({ factory }) {
    factory(() => React).apply({
      locale,
      effect: (fn) => fn(),
      slots: {
        inject: (_, register) => register(),
        register: ({ name }, component) => {
          slots[name] = component
        },
      },
    })
  },
}
require('../../client.js')
const root = createRoot(document.querySelector('main'))
root.render(React.createElement(slots.main))
window.card = (meta) =>
  root.render(
    React.createElement(slots['tool.call.toolview'], { phase: 'result', block: { meta, content: [] } }),
  )
