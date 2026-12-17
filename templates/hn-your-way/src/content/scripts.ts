import {createMatcher} from '../match'
import type {Request, Status} from '../messages'
import {SELECTORS} from '../selectors'
import {EMPTY_LISTS, readLists, watchLists, type Lists} from '../settings'

const HIDDEN_CLASS = 'hn-your-way-hidden'
const REVEALED_CLASS = 'hn-your-way-revealed'
const WATCHED_CLASS = 'hn-your-way-watched'
const COLLAPSED_CLASS = 'hn-your-way-collapsed'
const TOGGLE_CLASS = 'hn-your-way-toggle'
const STORY_CLASSES = [HIDDEN_CLASS, REVEALED_CLASS, WATCHED_CLASS]

type Thread = {top: HTMLTableRowElement; replies: HTMLTableRowElement[]}

let lists: Lists = EMPTY_LISTS
let revealed = false
let hidden = 0

function storyRows() {
  return [
    ...document.querySelectorAll<HTMLTableRowElement>(SELECTORS.story)
  ].filter((row) => !row.closest(SELECTORS.storyPage))
}

function rowsOf(story: HTMLTableRowElement) {
  const rows: Element[] = [story]
  const subtext = story.nextElementSibling

  if (subtext && !subtext.matches(SELECTORS.story)) {
    rows.push(subtext)

    const spacer = subtext.nextElementSibling

    if (spacer?.classList.contains('spacer')) rows.push(spacer)
  }

  return rows
}

function hostsOf(story: HTMLTableRowElement) {
  const hosts: string[] = []
  const link = story.querySelector<HTMLAnchorElement>(SELECTORS.storyTitle)
  const site = story.querySelector(SELECTORS.storySite)?.textContent

  if (link && link.hostname !== location.hostname) {
    hosts.push(link.hostname.toLowerCase().replace(/^www\./, ''))
  }

  if (site) hosts.push(site.trim().toLowerCase())

  return hosts
}

function applyStories() {
  const verdictOf = createMatcher(lists)

  hidden = 0

  for (const story of storyRows()) {
    const title =
      story.querySelector(SELECTORS.storyTitle)?.textContent?.trim() ?? ''
    const verdict = verdictOf({title, hosts: hostsOf(story)})
    const muted = verdict === 'muted'

    if (muted) hidden++

    for (const row of rowsOf(story)) {
      row.classList.toggle(HIDDEN_CLASS, muted && !revealed)
      row.classList.toggle(REVEALED_CLASS, muted && revealed)
      row.classList.toggle(WATCHED_CLASS, verdict === 'watched')
    }
  }
}

function indentOf(row: Element) {
  const cell = row.querySelector(SELECTORS.commentIndent)

  return Number(cell?.getAttribute('indent') ?? 0) || 0
}

function threads() {
  const found: Thread[] = []

  for (const row of document.querySelectorAll<HTMLTableRowElement>(
    SELECTORS.comment
  )) {
    if (indentOf(row) === 0) found.push({top: row, replies: []})
    else found.at(-1)?.replies.push(row)
  }

  return found
}

function label(thread: Thread, collapsed: boolean) {
  if (!collapsed) return '[collapse thread]'

  const count = thread.replies.length

  if (count === 0) return '[expand]'

  return `[expand, ${count} ${count === 1 ? 'reply' : 'replies'}]`
}

function setCollapsed(
  thread: Thread,
  button: HTMLButtonElement,
  collapsed: boolean
) {
  thread.top
    .querySelector(SELECTORS.commentBody)
    ?.classList.toggle(COLLAPSED_CLASS, collapsed)

  for (const row of thread.replies) {
    row.classList.toggle(COLLAPSED_CLASS, collapsed)
  }

  button.textContent = label(thread, collapsed)
  button.setAttribute('aria-expanded', String(!collapsed))
}

function addToggles() {
  for (const thread of threads()) {
    const head = thread.top.querySelector(SELECTORS.commentHead)

    if (!head || head.querySelector(`.${TOGGLE_CLASS}`)) continue

    const button = document.createElement('button')

    button.type = 'button'
    button.className = TOGGLE_CLASS
    button.addEventListener('click', () => {
      setCollapsed(
        thread,
        button,
        button.getAttribute('aria-expanded') === 'true'
      )
    })
    setCollapsed(thread, button, false)
    head.append(' ', button)
  }
}

function removeAll() {
  for (const button of document.querySelectorAll(`.${TOGGLE_CLASS}`)) {
    button.remove()
  }

  for (const element of document.querySelectorAll(
    [...STORY_CLASSES, COLLAPSED_CLASS].map((name) => `.${name}`).join(', ')
  )) {
    element.classList.remove(...STORY_CLASSES, COLLAPSED_CLASS)
  }
}

function status(): Status {
  return {hidden, revealed}
}

function onMessage(
  request: Request,
  _sender: chrome.runtime.MessageSender,
  sendResponse: (response: Status) => void
) {
  if (request.type === 'reveal') {
    revealed = request.revealed
    applyStories()
  }

  sendResponse(status())
}

function update(next: Lists) {
  lists = next
  applyStories()
}

export default function initial() {
  addToggles()
  applyStories()
  void readLists().then(update)

  const stopWatching = watchLists(update)

  chrome.runtime.onMessage.addListener(onMessage)

  return () => {
    stopWatching()
    chrome.runtime.onMessage.removeListener(onMessage)
    removeAll()
  }
}
