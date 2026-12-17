import {countNotes, readNote, writeNote} from '../notes'
import {recordFrom, type SalesforceRecord} from '../record'

const SAVE_DELAY_MS = 400

const empty = document.querySelector<HTMLParagraphElement>('#empty')!
const section = document.querySelector<HTMLElement>('#record')!
const type = document.querySelector<HTMLParagraphElement>('#record-type')!
const name = document.querySelector<HTMLHeadingElement>('#record-name')!
const id = document.querySelector<HTMLParagraphElement>('#record-id')!
const note = document.querySelector<HTMLTextAreaElement>('#note')!
const status = document.querySelector<HTMLSpanElement>('#status')!
const clear = document.querySelector<HTMLButtonElement>('#clear')!
const count = document.querySelector<HTMLElement>('#count')!

let current: SalesforceRecord | null = null
let timer: number | undefined

async function showCount() {
  const total = await countNotes()

  count.textContent = total === 1 ? '1 note in this browser' : `${total} notes in this browser`
}

async function save() {
  window.clearTimeout(timer)
  timer = undefined

  if (!current) return

  await writeNote(current, note.value)
  status.textContent = note.value.trim() ? 'Saved' : ''
  clear.disabled = !note.value.trim()
  void showCount()
}

async function show(record: SalesforceRecord | null) {
  if (timer !== undefined) await save()
  if (record?.id === current?.id && record) {
    name.textContent = record.name
    return
  }

  current = record
  empty.hidden = Boolean(record)
  section.hidden = !record

  if (!record) return

  const saved = await readNote(record.id)

  type.textContent = record.type
  name.textContent = record.name
  id.textContent = record.id
  note.value = saved?.text ?? ''
  clear.disabled = !saved
  status.textContent = saved
    ? `Last saved ${new Date(saved.updatedAt).toLocaleString()}`
    : ''
}

async function refresh() {
  const [tab] = await chrome.tabs.query({active: true, currentWindow: true})

  await show(recordFrom(tab?.url, tab?.title))
}

note.addEventListener('input', () => {
  status.textContent = 'Saving...'
  window.clearTimeout(timer)
  timer = window.setTimeout(() => void save(), SAVE_DELAY_MS)
})

clear.addEventListener('click', async () => {
  note.value = ''
  await save()
  status.textContent = 'Note deleted'
})

chrome.tabs.onActivated.addListener(() => void refresh())
chrome.tabs.onUpdated.addListener((_tabId, change, tab) => {
  if (tab.active && (change.url || change.title)) void refresh()
})
chrome.windows.onFocusChanged.addListener(() => void refresh())
window.addEventListener('pagehide', () => void save())

void refresh()
void showCount()
