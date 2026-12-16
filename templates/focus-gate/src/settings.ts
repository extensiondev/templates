export type Settings = {
  focus: boolean
  sites: string[]
  seconds: number
}

export const DEFAULTS: Settings = {
  focus: true,
  sites: ['news.ycombinator.com', 'reddit.com', 'x.com', 'youtube.com'],
  seconds: 10
}

export const PASS_MINUTES = 10

export async function readSettings(): Promise<Settings> {
  const stored = await chrome.storage.local.get(DEFAULTS)

  return {
    focus: typeof stored.focus === 'boolean' ? stored.focus : DEFAULTS.focus,
    sites: Array.isArray(stored.sites) ? stored.sites : DEFAULTS.sites,
    seconds:
      typeof stored.seconds === 'number' ? stored.seconds : DEFAULTS.seconds
  }
}

export async function writeSettings(settings: Partial<Settings>) {
  await chrome.storage.local.set(settings)
}

export function watchSettings(onChange: (settings: Settings) => void) {
  const listener = (_changes: unknown, area: string) => {
    if (area === 'local') void readSettings().then(onChange)
  }

  chrome.storage.onChanged.addListener(listener)

  return () => chrome.storage.onChanged.removeListener(listener)
}

export function cleanSite(line: string) {
  const value = line.trim().toLowerCase()

  if (!value) return ''

  try {
    const url = new URL(value.includes('://') ? value : `https://${value}`)

    return url.hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

export function matchSite(hostname: string, sites: string[]) {
  const host = hostname.toLowerCase().replace(/^www\./, '')

  return sites.find((site) => host === site || host.endsWith(`.${site}`))
}
