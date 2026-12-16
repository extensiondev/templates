export type Note = {id: string; time: number; text: string}

export type Line = {time: number; text: string}

export type VideoState = {
  videoId: string | null
  title: string
  time: number
  transcript: Line[]
}

export type Message =
  | {type: 'read'}
  | {type: 'open-transcript'}
  | {type: 'seek'; time: number}
  | {type: 'changed'}

const key = (videoId: string) => `notes:${videoId}`

export async function readNotes(videoId: string): Promise<Note[]> {
  const stored = await chrome.storage.local.get(key(videoId))
  const notes = stored[key(videoId)]

  return Array.isArray(notes) ? (notes as Note[]) : []
}

export async function writeNotes(videoId: string, notes: Note[]) {
  const sorted = [...notes].sort((a, b) => a.time - b.time)

  if (sorted.length === 0) {
    await chrome.storage.local.remove(key(videoId))
    return
  }

  await chrome.storage.local.set({[key(videoId)]: sorted})
}

export function formatTime(seconds: number) {
  const total = Math.max(0, Math.floor(seconds))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = String(total % 60).padStart(2, '0')

  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`
}

export function parseTime(label: string) {
  return label
    .trim()
    .split(':')
    .map(Number)
    .reduce((sum, part) => sum * 60 + (Number.isFinite(part) ? part : 0), 0)
}
