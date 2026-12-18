import { test } from 'node:test'
import assert from 'node:assert/strict'
import { candidates } from '../scripts/versions.mjs'

const current = '2.0.0-alpha.21'
test('旧版和已支持版本不重复测试', () => {
  assert.deepEqual(candidates(current, { latest: '1.6.4', next: current }), [])
  assert.deepEqual(candidates(current, { latest: '1.6.4' }), [])
})
test('预发布序号按数值比较，相同标签去重', () => {
  const next = '2.0.0-alpha.100'
  assert.deepEqual(candidates(current, { latest: next, next }), [next])
})
test('稳定版和预览版同时更新时分别验证', () => {
  assert.deepEqual(candidates(current, { latest: '2.0.0', next: '2.1.0-beta.1' }),
    ['2.0.0', '2.1.0-beta.1'])
})
test('拒绝非精确版本和无效标签', () => {
  assert.throws(() => candidates('^2.0.0', { latest: '2.0.1' }))
  assert.throws(() => candidates(current, { latest: 'latest' }))
})
