import {keysFor, readNotes, saveNote, type Keys} from '../notes'

const editor = document.querySelector<HTMLElement>('#editor')!
const unsupported = document.querySelector<HTMLParagraphElement>('#unsupported')!
const pageNote = document.querySelector<HTMLTextAreaElement>('#page-note')!
const siteNote = document.querySelector<HTMLTextAreaElement>('#site-note')!
const pageAddress = document.querySelector<HTMLSpanElement>('#page-address')!
const siteAddress = document.querySelector<HTMLSpanElement>('#site-address')!
const saved = document.querySelector<HTMLSpanElement>('#saved')!
const othersSection = document.querySelector<HTMLElement>('#others-section')!
const others = document.querySelector<HTMLUListElement>('#others')!

const SAVE_DELAY_MS = 400

let keys: Keys | null = null
let tab: chrome.tabs.Tab | undefined
let timer = 0

async function load() {
  ;[tab] = await chrome.tabs.query({active: true, currentWindow: true})
  keys = keysFor(tab?.url)
  editor.hidden = !keys
  unsupported.hidden = Boolean(keys)

  if (!keys || !tab?.url) return

  const notes = await readNotes()
  const address = new URL(tab.url)

  pageNote.value = notes[keys.page]?.text ?? ''
  siteNote.value = notes[keys.site]?.text ?? ''
  pageAddress.textContent = address.pathname
  siteAddress.textContent = keys.host

  const prefix = `page:${address.origin}`
  const pages = Object.entries(notes).filter(
    ([key]) => key.startsWith(prefix) && key !== keys!.page
  )

  others.replaceChildren(
    ...pages.map(([, note]) => {
      const item = document.createElement('li')
      const link = document.createElement('a')
      const text = document.createElement('p')

      link.href = note.url
      link.textContent = note.title || note.url
      link.addEventListener('click', (event) => {
        event.preventDefault()
        if (tab?.id) void chrome.tabs.update(tab.id, {url: note.url})
      })
      text.textContent = note.text
      item.append(link, text)

      return item
    })
  )
  othersSection.hidden = pages.length === 0
}

function queueSave() {
  clearTimeout(timer)
  saved.textContent = ''
  timer = setTimeout(async () => {
    if (!keys || !tab?.url) return

    const updatedAt = Date.now()

    await saveNote(keys.page, {text: pageNote.value, title: tab.title ?? '', url: tab.url, updatedAt})
    await saveNote(keys.site, {text: siteNote.value, title: keys.host, url: tab.url, updatedAt})
    saved.textContent = 'Saved'
  }, SAVE_DELAY_MS) as unknown as number
}

pageNote.addEventListener('input', queueSave)
siteNote.addEventListener('input', queueSave)

chrome.tabs.onActivated.addListener(() => void load())
chrome.tabs.onUpdated.addListener((tabId, change) => {
  if (tabId === tab?.id && change.url) void load()
})
void load()
