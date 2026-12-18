export const LICENSE_ENDPOINT = 'https://licenses.example.com/v1/validate'

export const DEMO_MODE = true

export const DEMO_KEYS: Record<string, {expiresAt?: string}> = {
  'DEMO-PRO-2026': {},
  'DEMO-TRIAL-0001': {expiresAt: '2099-12-31T23:59:59Z'},
  'DEMO-EXPIRED-0000': {expiresAt: '2020-01-01T00:00:00Z'}
}

export const RECHECK_INTERVAL_MINUTES = 12 * 60

export const REQUEST_TIMEOUT_MS = 10_000
