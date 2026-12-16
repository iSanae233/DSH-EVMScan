import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const pkg = JSON.parse(readFileSync('package.json'))
mkdirSync('dist', { recursive: true })
const filename = pkg.name + '-' + pkg.version + '.tgz'
execFileSync(
  process.execPath,
  [process.env.npm_execpath, 'pack', '--ignore-scripts', '--pack-destination', 'dist'],
  { stdio: 'inherit' },
)
const archive = 'dist/' + filename
const tar = (...args) => execFileSync('tar', [...args], { maxBuffer: 8 * 1024 * 1024 })
const files = [
  'LICENSE',
  'locale/en.json',
  'locale/zh.json',
  'README.md',
  'README_ZH.md',
  'docs/guide.zh.md',
  'package.json',
  'index.js',
  'client.js',
  'cordis.patch.yml',
  'docs/images/workbench-en.png',
  'docs/images/nft-en.png',
  'docs/images/workbench.png',
  'docs/images/nft.png',
]
assert.deepEqual(
  tar('-tzf', archive).toString().trim().split(/\r?\n/).sort(),
  files.map((f) => 'package/' + f).sort(),
)
for (const file of files) {
  const packed = tar('-xOzf', archive, 'package/' + file)
  if (file === 'package.json') assert.deepEqual(JSON.parse(packed), pkg)
  else assert.deepEqual(packed, readFileSync(file))
}
const digest = createHash('sha256').update(readFileSync(archive)).digest('hex')
writeFileSync('dist/SHA256SUMS', digest + '  ' + filename + '\n')
console.log('Verified', filename, digest)
