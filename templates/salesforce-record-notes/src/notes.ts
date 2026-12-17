import type {SalesforceRecord} from './record'

export type Note = {text: string; type: string; name: string; updatedAt: string}

const key = (id: string) => `note:${id}`

export async function readNote(id: string): Promise<Note | null> {
  const stored = await chrome.storage.local.get(key(id))
  const note = stored[key(id)] as Note | undefined

  return typeof note?.text === 'string' ? note : null
}

export async function writeNote(record: SalesforceRecord, text: string) {
  if (!text.trim()) {
    await chrome.storage.local.remove(key(record.id))
    return
  }

  const note: Note = {
    text,
    type: record.type,
    name: record.name,
    updatedAt: new Date().toISOString()
  }

  await chrome.storage.local.set({[key(record.id)]: note})
}

export async function countNotes() {
  const stored = await chrome.storage.local.get(null)

  return Object.keys(stored).filter((name) => name.startsWith('note:')).length
}
