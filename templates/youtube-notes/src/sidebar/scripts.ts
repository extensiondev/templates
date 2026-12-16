import {
  formatTime,
  readNotes,
  writeNotes,
  type Message,
  type Note,
  type VideoState
} from '../notes'

const $ = <T extends HTMLElement>(id: string) =>
  document.getElementById(id) as T

const title = $<HTMLHeadingElement>('title')
const status = $<HTMLParagraphElement>('status')
const notesBlock = $<HTMLElement>('notes-block')
const transcriptBlock = $<HTMLElement>('transcript-block')
const form = $<HTMLFormElement>('note-form')
const text = $<HTMLTextAreaElement>('note-text')
const now = $<HTMLSpanElement>('now')
const notesList = $<HTMLOListElement>('notes')
const transcriptList = $<HTMLOListElement>('transcript')
const transcriptHint = $<HTMLParagraphElement>('transcript-hint')
const loadTranscript = $<HTMLButtonElement>('load-transcript')

let tabId: number | null = null
let state: VideoState | null = null
let notes: Note[] = []

async function send<T>(message: Message): Promise<T | null> {
  if (tabId === null) return null

  try {
    return (await chrome.tabs.sendMessage(tabId, message)) as T
  } catch {
    return null
  }
}

function timeButton(time: number) {
  const button = document.createElement('button')

  button.type = 'button'
  button.className = 'time'
  button.textContent = formatTime(time)
  button.addEventListener('click', () => void send({type: 'seek', time}))

  return button
}

function renderNotes() {
  notesList.replaceChildren(
    ...notes.map((note) => {
      const item = document.createElement('li')
      const body = document.createElement('span')
      const remove = document.createElement('button')

      body.className = 'text'
      body.textContent = note.text
      remove.type = 'button'
      remove.className = 'remove'
      remove.textContent = 'Delete'
      remove.setAttribute('aria-label', `Delete note at ${formatTime(note.time)}`)
      remove.addEventListener('click', async () => {
        if (!state?.videoId) return

        notes = notes.filter((n) => n.id !== note.id)
        await writeNotes(state.videoId, notes)
        renderNotes()
      })

      item.append(timeButton(note.time), body, remove)

      return item
    })
  )
}

function renderTranscript() {
  const lines = state?.transcript ?? []

  transcriptHint.hidden = lines.length > 0
  loadTranscript.hidden = lines.length > 0
  transcriptList.replaceChildren(
    ...lines.map((line) => {
      const item = document.createElement('li')
      const body = document.createElement('span')

      body.className = 'text'
      body.textContent = line.text
      item.append(timeButton(line.time), body)

      return item
    })
  )
}

async function refresh() {
  const [tab] = await chrome.tabs.query({active: true, currentWindow: true})

  tabId = tab?.id ?? null
  state = await send<VideoState>({type: 'read'})

  const onVideo = Boolean(state?.videoId)

  notesBlock.hidden = !onVideo
  transcriptBlock.hidden = !onVideo
  title.textContent = onVideo ? state!.title : 'YouTube Notes'
  status.textContent = onVideo
    ? 'Notes are saved for this video only.'
    : 'Open a YouTube video to take notes.'

  if (!onVideo) return

  now.textContent = formatTime(state!.time)
  notes = await readNotes(state!.videoId!)
  renderNotes()
  renderTranscript()
}

form.addEventListener('submit', async (event) => {
  event.preventDefault()

  const value = text.value.trim()

  if (!value) return

  const fresh = await send<VideoState>({type: 'read'})

  if (!fresh?.videoId) return

  state = fresh
  notes = [
    ...(await readNotes(fresh.videoId)),
    {id: crypto.randomUUID(), time: fresh.time, text: value}
  ]
  await writeNotes(fresh.videoId, notes)
  notes = await readNotes(fresh.videoId)
  text.value = ''
  renderNotes()
})

text.addEventListener('focus', async () => {
  const fresh = await send<VideoState>({type: 'read'})

  if (fresh) now.textContent = formatTime(fresh.time)
})

loadTranscript.addEventListener('click', async () => {
  const opened = await send<boolean>({type: 'open-transcript'})

  transcriptHint.textContent = opened
    ? 'Loading the transcript...'
    : 'This video shows no transcript.'
  window.setTimeout(() => void refresh(), 1500)
})

chrome.runtime.onMessage.addListener((message: Message) => {
  if (message.type === 'changed') void refresh()
})
chrome.tabs.onActivated.addListener(() => void refresh())
chrome.tabs.onUpdated.addListener((_id, info) => {
  if (info.status === 'complete') void refresh()
})

void refresh()
