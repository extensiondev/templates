export const DEFAULT_MODEL = 'claude-haiku-5-5'

export type Settings = {apiKey: string; model: string}

const DEFAULTS: Settings = {apiKey: '', model: DEFAULT_MODEL}

export async function readSettings(): Promise<Settings> {
  const {settings} = await chrome.storage.local.get('settings')
  const stored = {...DEFAULTS, ...(settings ?? {})}

  return {...stored, model: stored.model || DEFAULT_MODEL}
}

export async function writeSettings(settings: Settings) {
  await chrome.storage.local.set({settings})
}

export async function clearKey() {
  const settings = await readSettings()

  await writeSettings({...settings, apiKey: ''})
}
