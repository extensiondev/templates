import {SELECTORS} from './selectors'

export type SwitchKey = keyof typeof SELECTORS

export type Settings = Record<SwitchKey, boolean> & {offIn: string[]}

export const CLASS_PREFIX = 'declutter-reddit-hide-'

export const SWITCHES: Record<
  SwitchKey,
  {label: string; hint: string; on: boolean}
> = {
  promoted: {
    label: 'Hide promoted posts',
    hint: 'Ads in the feed, on comment pages and in the sidebar.',
    on: true
  },
  sidebar: {
    label: 'Hide the right sidebar',
    hint: 'The post column grows to fill the space.',
    on: false
  },
  recommended: {
    label: 'Hide "Recommended"',
    hint: 'Suggested posts and community carousels.',
    on: true
  },
  popular: {
    label: 'Hide "Popular"',
    hint: 'The Popular link and the popular communities list.',
    on: true
  },
  chat: {
    label: 'Hide the chat button',
    hint: 'The chat entry in the top bar.',
    on: false
  }
}

export const SWITCH_KEYS = Object.keys(SWITCHES) as SwitchKey[]

export const DEFAULTS: Settings = {
  ...(Object.fromEntries(
    SWITCH_KEYS.map((key) => [key, SWITCHES[key].on])
  ) as Record<SwitchKey, boolean>),
  offIn: []
}

export async function readSettings(): Promise<Settings> {
  const stored = await chrome.storage.sync.get(DEFAULTS)
  const settings: Settings = {...DEFAULTS, offIn: [...DEFAULTS.offIn]}

  for (const key of SWITCH_KEYS) {
    if (typeof stored[key] === 'boolean') settings[key] = stored[key]
  }

  if (Array.isArray(stored.offIn)) {
    settings.offIn = stored.offIn.filter(
      (name: unknown): name is string => typeof name === 'string'
    )
  }

  return settings
}

export async function writeSetting(key: SwitchKey, value: boolean) {
  await chrome.storage.sync.set({[key]: value})
}

export async function writeOffIn(names: string[]) {
  await chrome.storage.sync.set({offIn: names})
}

export function watchSettings(onChange: (settings: Settings) => void) {
  const listener = (_changes: unknown, area: string) => {
    if (area !== 'sync') return

    void readSettings().then(onChange)
  }

  chrome.storage.onChanged.addListener(listener)

  return () => chrome.storage.onChanged.removeListener(listener)
}

export function cleanSubreddit(line: string) {
  return line
    .trim()
    .replace(/^https?:\/\/[^/]+/i, '')
    .replace(/^\/?r\//i, '')
    .replace(/\/.*$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '')
}
