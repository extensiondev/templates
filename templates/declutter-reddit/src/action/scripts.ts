import {mountSwitches} from '../switch-list'
import {readSettings, watchSettings, type Settings} from '../settings'

function find<T extends HTMLElement>(selector: string, type: new () => T): T {
  const element = document.querySelector(selector)

  if (!(element instanceof type)) throw new Error(`Missing ${selector}`)

  return element
}

const list = find('#switches', HTMLUListElement)
const summary = find('#summary', HTMLElement)
const edit = find('#edit', HTMLButtonElement)
const showSwitches = mountSwitches(list)

function show(settings: Settings) {
  const count = settings.offIn.length

  showSwitches(settings)
  summary.textContent =
    count === 0
      ? 'On in every subreddit.'
      : `Off in ${count} ${count === 1 ? 'subreddit' : 'subreddits'}.`
}

edit.addEventListener('click', () => {
  void chrome.runtime.openOptionsPage()
  window.close()
})

async function init() {
  show(await readSettings())
  watchSettings(show)
}

void init()
