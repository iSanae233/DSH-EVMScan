import assert from 'node:assert/strict'

export const inject = ['tools']

// Loaded last in an isolated web profile. No model, API keys or live lookups.
export function apply(ctx) {
  setTimeout(async () => {
    try {
      const tool = ctx.tools.get('evmscan_lookup')
      assert.ok(tool.parameters.properties.kind.enum.includes('holdings'))
      await assert.rejects(tool.execute({ kind: 'balance', target: 'invalid' }), { status: 400 })
      console.log('EVMScan tool smoke test passed')
      process.exit(0)
    } catch (error) {
      console.error(error.message)
      process.exit(1)
    }
  }, 2000)
}
