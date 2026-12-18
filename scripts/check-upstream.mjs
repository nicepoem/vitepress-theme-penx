import { appendFileSync, readFileSync } from 'node:fs'
import { candidates } from './versions.mjs'
import assert from 'node:assert/strict'

const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const pinned = pkg.peerDependencies.vitepress
assert.equal(pinned, pkg.devDependencies.vitepress)
const res = await fetch('https://registry.npmjs.org/-/package/vitepress/dist-tags', {
  signal: AbortSignal.timeout(20000),
})
if (!res.ok) throw Error('npm registry: ' + res.status)
const { latest, next } = await res.json()
const versions = candidates(pinned, { latest, next })
const summary = `Penx ${pkg.version} supports VitePress ${pinned}. npm latest: ${latest}, next: ${next || 'none'}. Candidates: ${versions.join(', ') || 'none'}.`
console.log(summary)
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + '\n')
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, 'candidates=' + versions.join(' ') + '\n')
