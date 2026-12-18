import { execFileSync } from 'node:child_process'
import { rmSync, copyFileSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert/strict'

const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
assert.equal(pkg.peerDependencies.vitepress, pkg.devDependencies.vitepress)
const site = mkdtempSync(join(tmpdir(), 'penx-test-'))
const tarball = `${pkg.name}-${pkg.version}.tgz`
const cli = process.env.npm_execpath
const pnpm = (cwd, ...args) => {
  const js = /\.[cm]?js$/.test(cli)
  execFileSync(js ? process.execPath : cli, js ? [cli, ...args] : args, { cwd, stdio: 'inherit' })
}
pnpm('.', 'pack', '--ignore-scripts', '--pack-destination', site)
copyFileSync('tests/penx.test.mjs', join(site, 'penx.test.mjs'))
const vitepress = process.env.PENX_TEST_VITEPRESS || pkg.peerDependencies.vitepress
writeFileSync(join(site, 'package.json'), JSON.stringify({
  private: true, type: 'module', packageManager: pkg.packageManager,
  dependencies: { [pkg.name]: 'file:./' + tarball, vitepress, vue: pkg.devDependencies.vue },
}))
copyFileSync('pnpm-workspace.yaml', join(site, 'pnpm-workspace.yaml'))
pnpm(site, 'install', '--prefer-offline')
const installed = name => JSON.parse(readFileSync(join(site, 'node_modules', name, 'package.json'), 'utf8')).version
assert.equal(installed(pkg.name), pkg.version)
assert.equal(installed('vitepress'), vitepress)
execFileSync(process.execPath, ['--test', 'penx.test.mjs'], { cwd: site, stdio: 'inherit' })
console.log('Verified', tarball)
if (process.env.PENX_ARTIFACT === '1') copyFileSync(join(site, tarball), tarball)
rmSync(site, { recursive: true, force: true })
