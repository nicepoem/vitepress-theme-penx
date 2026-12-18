import { appendFileSync, readFileSync } from 'node:fs'
import semver from 'semver'
import assert from 'node:assert/strict'

const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const pinned = pkg.peerDependencies.vitepress
assert.equal(pinned, pkg.devDependencies.vitepress)
const res = await fetch('https://registry.npmjs.org/-/package/vitepress/dist-tags', {
  signal: AbortSignal.timeout(20000),
})
if (!res.ok) throw Error('npm registry: ' + res.status)
const { latest, next } = await res.json()
const valid = v => /^\d+\.\d+\.\d+(-[a-zA-Z0-9.-]+)?$/.test(v)
assert.ok(valid(latest) && valid(pinned))
if (next) assert.ok(valid(next))
const candidate = [latest, next].filter(v => v && semver.gt(v, pinned)).sort(semver.rcompare)[0]
const summary = `Penx ${pkg.version} supports VitePress ${pinned}. npm latest: ${latest}, next: ${next || 'none'}. Candidate: ${candidate || 'none'}.`
console.log(summary)
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary + '\n')
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, 'candidate=' + (candidate || '') + '\n')
