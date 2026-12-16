import type {
  PenxAuthRecord,
  PenxAuthScope,
  PenxAuthTarget,
  PenxLoginInfo,
  PenxPrivateOptions,
} from './types'

const STORAGE_PREFIX = 'penx-private-auth:'

export function toStr(value: unknown): string {
  if (value == null)
    return ''
  return String(value)
}

/** 解析 `1d` / `1h` / 数字秒 → 毫秒时长 */
export function parseExpireMs(expire: string | number | undefined, fallback = '1d'): number {
  const raw = expire == null || expire === '' ? fallback : expire
  if (typeof raw === 'number' && Number.isFinite(raw))
    return Math.max(0, raw) * 1000

  const text = String(raw).trim()
  const m = /^(\d+(?:\.\d+)?)(d|h|s)?$/i.exec(text)
  if (!m)
    return 24 * 60 * 60 * 1000

  const n = Number(m[1])
  const unit = (m[2] || 's').toLowerCase()
  if (unit === 'd')
    return n * 24 * 60 * 60 * 1000
  if (unit === 'h')
    return n * 60 * 60 * 1000
  return n * 1000
}

function storageKey(scope: PenxAuthScope): string {
  return `${STORAGE_PREFIX}${scope.type}:${scope.key}`
}

function pickStore(session: boolean): Storage | null {
  if (typeof window === 'undefined')
    return null
  return session ? sessionStorage : localStorage
}

export function readAuth(scope: PenxAuthScope): PenxAuthRecord | null {
  if (typeof window === 'undefined')
    return null

  for (const store of [localStorage, sessionStorage]) {
    try {
      const raw = store.getItem(storageKey(scope))
      if (!raw)
        continue
      const data = JSON.parse(raw) as PenxAuthRecord
      if (!data?.expireAt || Date.now() > data.expireAt) {
        store.removeItem(storageKey(scope))
        continue
      }
      return data
    }
    catch {
      // ignore
    }
  }
  return null
}

export function writeAuth(
  scope: PenxAuthScope,
  username: string,
  info: Pick<PenxLoginInfo, 'expire' | 'session'>,
  defaults: Pick<PenxPrivateOptions, 'expire' | 'session'>,
): void {
  const session = info.session ?? defaults.session ?? false
  const store = pickStore(session)
  if (!store)
    return

  const expireMs = parseExpireMs(info.expire ?? defaults.expire, '1d')
  const record: PenxAuthRecord = {
    username,
    expireAt: Date.now() + expireMs,
    scope: scope.type,
    key: scope.key,
  }

  // 避免双存储冲突
  try {
    localStorage.removeItem(storageKey(scope))
    sessionStorage.removeItem(storageKey(scope))
  }
  catch {
    // ignore
  }

  store.setItem(storageKey(scope), JSON.stringify(record))
}

export function clearAuth(scope: PenxAuthScope): void {
  if (typeof window === 'undefined')
    return
  try {
    localStorage.removeItem(storageKey(scope))
    sessionStorage.removeItem(storageKey(scope))
  }
  catch {
    // ignore
  }
}

/** 清除一组作用域的登录态 */
export function clearAuthTargets(targets: PenxAuthTarget[]): void {
  for (const t of targets)
    clearAuth(t.scope)
}

export function matchCredential(
  username: string,
  password: string,
  list: PenxLoginInfo[],
): PenxLoginInfo | null {
  const u = toStr(username).trim()
  const p = toStr(password)
  for (const item of list) {
    if (toStr(item.username).trim() === u && toStr(item.password) === p)
      return item
  }
  return null
}

function resolveRealmId(frontmatter: Record<string, unknown>): string {
  // Teek 用 privateRealm；Penx 同时认 realm
  return toStr(frontmatter.realm ?? frontmatter.privateRealm).trim()
}

/** 从 frontmatter + 全局配置收集可用凭证与作用域 */
export function resolveAuthTargets(
  frontmatter: Record<string, unknown>,
  path: string,
  options: PenxPrivateOptions,
): PenxAuthTarget[] {
  const targets: PenxAuthTarget[] = []

  const pageCreds: PenxLoginInfo[] = []
  if (frontmatter.username != null && frontmatter.password != null) {
    pageCreds.push({
      username: toStr(frontmatter.username),
      password: toStr(frontmatter.password),
      expire: frontmatter.expire as string | number | undefined,
      session: frontmatter.session as boolean | undefined,
      strategy: frontmatter.strategy as PenxLoginInfo['strategy'] | undefined,
    })
  }
  const loginInfo = frontmatter.loginInfo
  if (Array.isArray(loginInfo)) {
    for (const item of loginInfo) {
      if (item && typeof item === 'object') {
        const row = item as PenxLoginInfo
        pageCreds.push({
          username: toStr(row.username),
          password: toStr(row.password),
          expire: row.expire,
          session: row.session,
          strategy: row.strategy,
        })
      }
    }
  }
  if (pageCreds.length) {
    targets.push({
      scope: { type: 'page', key: path },
      credentials: pageCreds,
    })
  }

  const realmId = resolveRealmId(frontmatter)
  if (realmId && options.realm?.[realmId]?.length) {
    targets.push({
      scope: { type: 'realm', key: realmId },
      credentials: options.realm[realmId],
    })
  }

  // 仅当文章未配置 page / realm 凭证时，才用全局 pages 兜底
  if (!targets.length && options.pages?.length) {
    targets.push({
      scope: { type: 'pages', key: 'pages' },
      credentials: options.pages,
    })
  }

  return targets
}

export function isAuthenticated(targets: PenxAuthTarget[]): boolean {
  for (const t of targets) {
    const record = readAuth(t.scope)
    if (!record)
      continue
    // 凭证已从配置移除时，旧登录态失效
    const matched = t.credentials.find(c => toStr(c.username).trim() === record.username)
    if (!matched)
      continue
    // strategy: always → 每次都要重新登录（有记录也视为未登录）
    if (matched.strategy === 'always')
      continue
    return true
  }
  return false
}

export function tryLogin(
  username: string,
  password: string,
  targets: PenxAuthTarget[],
  defaults: Pick<PenxPrivateOptions, 'expire' | 'session'>,
): boolean {
  for (const t of targets) {
    const hit = matchCredential(username, password, t.credentials)
    if (hit) {
      // always 策略不落盘，避免无效存储
      if (hit.strategy !== 'always')
        writeAuth(t.scope, toStr(username).trim(), hit, defaults)
      return true
    }
  }
  return false
}
