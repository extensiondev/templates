export type ListName = 'mutedKeywords' | 'mutedDomains' | 'watchedKeywords'

export type Lists = Record<ListName, string[]>

export const LIST_NAMES: ListName[] = [
  'mutedKeywords',
  'mutedDomains',
  'watchedKeywords'
]

export const EMPTY_LISTS: Lists = {
  mutedKeywords: [],
  mutedDomains: [],
  watchedKeywords: []
}

function cleanList(value: unknown): string[] {
  if (!Array.isArray(value)) return []

  return value.filter((item): item is string => typeof item === 'string')
}

export function cleanKeyword(value: string) {
  return value.trim().replace(/\s+/g, ' ')
}

export function cleanDomain(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/^[a-z]+:\/\//, '')
    .replace(/^www\./, '')
    .replace(/[?#].*$/, '')
    .replace(/\/+$/, '')
}

export async function readLists(): Promise<Lists> {
  const stored = await chrome.storage.sync.get(EMPTY_LISTS)

  return {
    mutedKeywords: cleanList(stored.mutedKeywords),
    mutedDomains: cleanList(stored.mutedDomains),
    watchedKeywords: cleanList(stored.watchedKeywords)
  }
}

export async function writeList(name: ListName, items: string[]) {
  await chrome.storage.sync.set({[name]: items})
}

export function watchLists(onChange: (lists: Lists) => void) {
  const listener = (
    changes: Record<string, chrome.storage.StorageChange>,
    area: string
  ) => {
    if (area !== 'sync') return
    if (!LIST_NAMES.some((name) => name in changes)) return

    void readLists().then(onChange)
  }

  chrome.storage.onChanged.addListener(listener)

  return () => chrome.storage.onChanged.removeListener(listener)
}
