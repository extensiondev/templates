import type {ProviderId} from './providers'

export type Settings = {provider: ProviderId; apiKey: string; model: string}

const DEFAULTS: Settings = {provider: 'openai', apiKey: '', model: ''}

export async function readSettings(): Promise<Settings> {
  const {settings} = await chrome.storage.local.get('settings')

  return {...DEFAULTS, ...(settings ?? {})}
}

export async function writeSettings(settings: Settings) {
  await chrome.storage.local.set({settings})
}

export async function clearKey() {
  const settings = await readSettings()

  await writeSettings({...settings, apiKey: ''})
}
