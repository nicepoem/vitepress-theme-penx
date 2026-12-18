import semver from 'semver'

export function candidates(pinned, { latest, next }) {
  const versions = [latest]
  if (next !== undefined) versions.push(next)
  for (const v of [pinned, ...versions]) {
    if (!semver.valid(v) || semver.valid(v) !== v)
      throw new Error('Expected an exact VitePress version: ' + v)
  }
  return [...new Set(versions)].filter(v => semver.gt(v, pinned))
}
