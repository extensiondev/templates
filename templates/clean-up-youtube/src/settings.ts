import {SELECTORS} from './selectors'

export type SwitchKey = keyof typeof SELECTORS

export type Settings = Record<SwitchKey, boolean>

export const ATTRIBUTE = 'data-clean-up-youtube'

export const SWITCHES: Record<
  SwitchKey,
  {label: string; hint: string; on: boolean}
> = {
  shorts: {
    label: 'Hide Shorts',
    hint: 'Shelves, search results and the Shorts menu entry.',
    on: true
  },
  sidebar: {
    label: 'Hide the sidebar',
    hint: 'The suggested videos beside the one you are watching.',
    on: true
  },
  comments: {
    label: 'Hide comments',
    hint: 'The comments under videos and on Shorts.',
    on: true
  }
}

export const SWITCH_KEYS = Object.keys(SWITCHES) as SwitchKey[]

export const DEFAULTS = Object.fromEntries(
  SWITCH_KEYS.map((key) => [key, SWITCHES[key].on])
) as Settings

export async function readSettings(): Promise<Settings> {
  const stored = await chrome.storage.local.get(DEFAULTS)
  const settings = {...DEFAULTS}

  for (const key of SWITCH_KEYS) {
    if (typeof stored[key] === 'boolean') settings[key] = stored[key]
  }

  return settings
}

export async function writeSetting(key: SwitchKey, value: boolean) {
  await chrome.storage.local.set({[key]: value})
}

export function watchSettings(onChange: (settings: Settings) => void) {
  const listener = (_changes: unknown, area: string) => {
    if (area !== 'local') return

    void readSettings().then(onChange)
  }

  chrome.storage.onChanged.addListener(listener)

  return () => chrome.storage.onChanged.removeListener(listener)
}
