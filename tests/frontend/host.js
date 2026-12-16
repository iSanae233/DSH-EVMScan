import React from 'react'
import { createRoot } from 'react-dom/client'

const slots = {}
window.__ModuleLoader__ = {
  load({ factory }) {
    factory(() => React).apply({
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
createRoot(document.querySelector('main')).render(React.createElement(slots.main))
