export type Field =
  | {selector: string; kind: 'value'; value: string}
  | {selector: string; kind: 'checked'; checked: boolean}
  | {selector: string; kind: 'multiple'; values: string[]}

export type Recording = {
  id: string
  name: string
  path: string
  createdAt: number
  fields: Field[]
}

const keyFor = (origin: string) => `forms:${origin}`

export async function readRecordings(origin: string): Promise<Recording[]> {
  const key = keyFor(origin)
  const stored = await chrome.storage.local.get(key)
  const list = stored[key]

  return Array.isArray(list) ? (list as Recording[]) : []
}

async function writeRecordings(origin: string, list: Recording[]) {
  if (list.length) await chrome.storage.local.set({[keyFor(origin)]: list})
  else await chrome.storage.local.remove(keyFor(origin))
}

export async function addRecording(origin: string, recording: Recording) {
  await writeRecordings(origin, [recording, ...(await readRecordings(origin))])
}

export async function deleteRecording(origin: string, id: string) {
  const list = await readRecordings(origin)

  await writeRecordings(
    origin,
    list.filter((recording) => recording.id !== id)
  )
}
