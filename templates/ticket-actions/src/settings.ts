import type {SiteId} from './selectors'

export type Settings = Record<SiteId, boolean>

export const SWITCHES: Record<SiteId, {label: string; hint: string; on: boolean}> = {
  jira: {
    label: 'Jira',
    hint: 'Issue pages on your-team.atlassian.net.',
    on: true
  },
  zendesk: {
    label: 'Zendesk',
    hint: 'Ticket pages on your-team.zendesk.com.',
    on: true
  }
}

export const SITE_IDS = Object.keys(SWITCHES) as SiteId[]

export const DEFAULTS = Object.fromEntries(
  SITE_IDS.map((id) => [id, SWITCHES[id].on])
) as Settings

export async function readSettings(): Promise<Settings> {
  const stored = await chrome.storage.local.get(DEFAULTS)
  const settings = {...DEFAULTS}

  for (const id of SITE_IDS) {
    if (typeof stored[id] === 'boolean') settings[id] = stored[id]
  }

  return settings
}

export async function writeSetting(id: SiteId, value: boolean) {
  await chrome.storage.local.set({[id]: value})
}

export function watchSettings(onChange: (settings: Settings) => void) {
  const listener = (_changes: unknown, area: string) => {
    if (area !== 'local') return

    void readSettings().then(onChange)
  }

  chrome.storage.onChanged.addListener(listener)

  return () => chrome.storage.onChanged.removeListener(listener)
}
