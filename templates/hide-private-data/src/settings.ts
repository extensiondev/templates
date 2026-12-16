export const ENABLED_KEY = 'enabled'

export const ENABLED_BY_DEFAULT = false

export async function readEnabled(): Promise<boolean> {
  const stored = await chrome.storage.local.get({
    [ENABLED_KEY]: ENABLED_BY_DEFAULT
  })

  return stored[ENABLED_KEY] === true
}

export async function writeEnabled(value: boolean) {
  await chrome.storage.local.set({[ENABLED_KEY]: value})
}

export function watchEnabled(onChange: (enabled: boolean) => void) {
  const listener = (
    changes: Record<string, chrome.storage.StorageChange>,
    area: string
  ) => {
    if (area !== 'local' || !(ENABLED_KEY in changes)) return

    onChange(changes[ENABLED_KEY].newValue === true)
  }

  chrome.storage.onChanged.addListener(listener)

  return () => chrome.storage.onChanged.removeListener(listener)
}
