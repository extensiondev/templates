import {
  DEMO_KEYS,
  DEMO_MODE,
  LICENSE_ENDPOINT,
  RECHECK_INTERVAL_MINUTES,
  REQUEST_TIMEOUT_MS
} from './license-config'

export type Verdict = {
  key: string
  valid: boolean
  expiresAt?: string
  checkedAt: number
  error?: string
}

export type LicenseMessage = {type: 'license:check'; key?: string}

const KEY = 'license'
const INSTANCE_KEY = 'instance'

export function isLicensed(verdict: Verdict | null, now = Date.now()) {
  if (!verdict?.valid) return false
  if (!verdict.expiresAt) return true

  return Date.parse(verdict.expiresAt) > now
}

export function isStale(verdict: Verdict | null, now = Date.now()) {
  if (!verdict) return true

  return now - verdict.checkedAt > RECHECK_INTERVAL_MINUTES * 60_000
}

export async function readVerdict(): Promise<Verdict | null> {
  const stored = await chrome.storage.local.get(KEY)
  const verdict = stored[KEY] as Verdict | undefined

  return typeof verdict?.key === 'string' ? verdict : null
}

export async function writeVerdict(verdict: Verdict | null) {
  if (verdict) await chrome.storage.local.set({[KEY]: verdict})
  else await chrome.storage.local.remove(KEY)
}

export function watchVerdict(onChange: (verdict: Verdict | null) => void) {
  const listener = (
    changes: Record<string, chrome.storage.StorageChange>,
    area: string
  ) => {
    if (area !== 'local' || !(KEY in changes)) return

    onChange((changes[KEY].newValue as Verdict | undefined) ?? null)
  }

  chrome.storage.onChanged.addListener(listener)

  return () => chrome.storage.onChanged.removeListener(listener)
}

export async function instanceId(): Promise<string> {
  const stored = await chrome.storage.local.get(INSTANCE_KEY)

  if (typeof stored[INSTANCE_KEY] === 'string') return stored[INSTANCE_KEY]

  const id = crypto.randomUUID()

  await chrome.storage.local.set({[INSTANCE_KEY]: id})

  return id
}

function askDemo(key: string) {
  const match = DEMO_KEYS[key]

  return match ? {valid: true, expiresAt: match.expiresAt} : {valid: false}
}

async function askServer(key: string, instance: string) {
  const response = await fetch(LICENSE_ENDPOINT, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({key, instance}),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
  })

  if (!response.ok) throw new Error(`The license server answered ${response.status}`)

  const body = await response.json()

  if (typeof body?.valid !== 'boolean') {
    throw new Error('The license server answered without a valid field')
  }

  return {
    valid: body.valid as boolean,
    expiresAt: typeof body.expiresAt === 'string' ? body.expiresAt : undefined
  }
}

export async function validate(key: string): Promise<Verdict> {
  const trimmed = key.trim()
  const previous = await readVerdict()

  try {
    const answer = DEMO_MODE
      ? askDemo(trimmed)
      : await askServer(trimmed, await instanceId())

    return {key: trimmed, ...answer, checkedAt: Date.now()}
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    const kept = previous?.key === trimmed ? previous : null

    return {
      key: trimmed,
      valid: kept?.valid ?? false,
      expiresAt: kept?.expiresAt,
      checkedAt: kept?.checkedAt ?? 0,
      error: message
    }
  }
}

export function requestCheck(key?: string): Promise<Verdict | null> {
  const message: LicenseMessage = {type: 'license:check', key}

  return chrome.runtime.sendMessage(message)
}
