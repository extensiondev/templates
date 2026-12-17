import {mountSwitches} from '../switch-list'
import {
  cleanSubreddit,
  readSettings,
  watchSettings,
  writeOffIn
} from '../settings'

function find<T extends HTMLElement>(selector: string, type: new () => T): T {
  const element = document.querySelector(selector)

  if (!(element instanceof type)) throw new Error(`Missing ${selector}`)

  return element
}

const list = find('#switches', HTMLUListElement)
const form = find('#form', HTMLFormElement)
const subreddits = find('#subreddits', HTMLTextAreaElement)
const saved = find('#saved', HTMLElement)
const showSwitches = mountSwitches(list)

form.addEventListener('submit', async (event) => {
  event.preventDefault()

  const names = [
    ...new Set(subreddits.value.split('\n').map(cleanSubreddit))
  ].filter(Boolean)

  await writeOffIn(names)
  subreddits.value = names.map((name) => `r/${name}`).join('\n')
  saved.textContent = `Saved ${names.length} ${names.length === 1 ? 'subreddit' : 'subreddits'}.`
})

async function init() {
  const settings = await readSettings()

  showSwitches(settings)
  subreddits.value = settings.offIn.map((name) => `r/${name}`).join('\n')
  watchSettings(showSwitches)
}

void init()
