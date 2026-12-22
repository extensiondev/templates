export type Note = {text: string; title: string; url: string; updatedAt: number}

export type Notes = Record<string, Note>

export type Keys = {page: string; site: string; host: string}

export function keysFor(url: string | undefined): Keys | null {
  if (!url || !/^https?:\/\//.test(url)) return null

  const address = new URL(url)

  return {
    page: `page:${address.origin}${address.pathname}`,
    site: `site:${address.hostname}`,
    host: address.hostname
  }
}

export async function readNotes(): Promise<Notes> {
  const {notes} = await chrome.storage.local.get('notes')

  return notes ?? {}
}

export async function saveNote(key: string, note: Note) {
  const notes = await readNotes()

  if (note.text.trim()) notes[key] = note
  else delete notes[key]

  await chrome.storage.local.set({notes})
}

export function countFor(notes: Notes, keys: Keys | null) {
  if (!keys) return 0

  return [keys.page, keys.site].filter((key) => notes[key]?.text.trim()).length
}
