export type ProfileNote = {
  path: string
  name: string
  note: string
  tags: string[]
  updatedAt: string
}

const PREFIX = 'profile:'

const key = (path: string) => `${PREFIX}${path}`

function isNote(value: unknown): value is ProfileNote {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as ProfileNote).path === 'string' &&
    typeof (value as ProfileNote).note === 'string' &&
    Array.isArray((value as ProfileNote).tags)
  )
}

export function parseTags(text: string) {
  const tags = text
    .split(',')
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean)

  return [...new Set(tags)]
}

export async function readNote(path: string): Promise<ProfileNote | null> {
  const stored = await chrome.storage.local.get(key(path))
  const value = stored[key(path)]

  return isNote(value) ? value : null
}

export async function writeNote(
  path: string,
  name: string,
  note: string,
  tags: string[]
) {
  if (!note.trim() && tags.length === 0) {
    await chrome.storage.local.remove(key(path))
    return
  }

  const value: ProfileNote = {
    path,
    name,
    note,
    tags,
    updatedAt: new Date().toISOString()
  }

  await chrome.storage.local.set({[key(path)]: value})
}

export async function removeNote(path: string) {
  await chrome.storage.local.remove(key(path))
}

export async function listNotes(): Promise<ProfileNote[]> {
  const stored = await chrome.storage.local.get(null)

  return Object.entries(stored)
    .filter(([name, value]) => name.startsWith(PREFIX) && isNote(value))
    .map(([, value]) => value as ProfileNote)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

export function watchNotes(onChange: (paths: string[]) => void) {
  const listener = (
    changes: Record<string, chrome.storage.StorageChange>,
    area: string
  ) => {
    if (area !== 'local') return

    const paths = Object.keys(changes)
      .filter((name) => name.startsWith(PREFIX))
      .map((name) => name.slice(PREFIX.length))

    if (paths.length) onChange(paths)
  }

  chrome.storage.onChanged.addListener(listener)

  return () => chrome.storage.onChanged.removeListener(listener)
}
