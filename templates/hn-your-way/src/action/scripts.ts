import type {Request, Status} from '../messages'
import {readLists, watchLists, type Lists} from '../settings'

const REFRESH_DELAY_MS = 150

function find<T extends HTMLElement>(selector: string, type: new () => T): T {
  const element = document.querySelector(selector)

  if (!(element instanceof type)) throw new Error(`Missing ${selector}`)

  return element
}

const hidden = find('#hidden', HTMLElement)
const status = find('#status', HTMLElement)
const reveal = find('#reveal', HTMLButtonElement)
const lists = find('#lists', HTMLUListElement)
const options = find('#options', HTMLButtonElement)

let current: Status | null = null

function plural(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`
}

async function ask(request: Request): Promise<Status | null> {
  const [tab] = await chrome.tabs.query({active: true, currentWindow: true})

  if (tab?.id === undefined) return null

  try {
    return (await chrome.tabs.sendMessage(tab.id, request)) ?? null
  } catch {
    return null
  }
}

function showStatus(next: Status | null) {
  current = next

  if (!next) {
    hidden.textContent = '-'
    status.textContent =
      'Open a Hacker News page, or reload it if it was open before the extension started.'
    reveal.disabled = true
    reveal.textContent = 'Show them again'
    return
  }

  hidden.textContent = String(next.hidden)
  status.textContent = next.revealed
    ? `${plural(next.hidden, 'muted story is', 'muted stories are')} shown faded on this page.`
    : `${plural(next.hidden, 'story was', 'stories were')} hidden on this page.`
  reveal.disabled = next.hidden === 0
  reveal.textContent = next.revealed ? 'Hide them again' : 'Show them again'
}

function showLists(next: Lists) {
  const rows = [
    plural(next.mutedKeywords.length, 'muted keyword', 'muted keywords'),
    plural(next.mutedDomains.length, 'muted domain', 'muted domains'),
    plural(next.watchedKeywords.length, 'watched keyword', 'watched keywords')
  ]

  lists.replaceChildren(
    ...rows.map((text) => {
      const item = document.createElement('li')

      item.textContent = text

      return item
    })
  )
}

reveal.addEventListener('click', async () => {
  reveal.disabled = true
  showStatus(await ask({type: 'reveal', revealed: !current?.revealed}))
})

options.addEventListener('click', () => {
  void chrome.runtime.openOptionsPage()
})

async function init() {
  showLists(await readLists())
  showStatus(await ask({type: 'status'}))
  watchLists((next) => {
    showLists(next)
    window.setTimeout(async () => {
      showStatus(await ask({type: 'status'}))
    }, REFRESH_DELAY_MS)
  })
}

void init()
