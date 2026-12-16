import {KINDS, PATTERNS} from '../patterns'
import {readEnabled, watchEnabled, writeEnabled} from '../settings'

function find<T extends HTMLElement>(selector: string, type: new () => T): T {
  const element = document.querySelector(selector)

  if (!(element instanceof type)) throw new Error(`Missing ${selector}`)

  return element
}

const input = find('#enabled', HTMLInputElement)
const status = find('#status', HTMLElement)
const kinds = find('#kinds', HTMLUListElement)

for (const kind of KINDS) {
  const item = document.createElement('li')

  item.textContent = PATTERNS[kind].label
  kinds.append(item)
}

function show(enabled: boolean) {
  input.checked = enabled
  input.disabled = false
  status.textContent = enabled
    ? 'On. Matches show as solid bars.'
    : 'Off. Pages show everything.'
}

input.addEventListener('change', () => {
  void writeEnabled(input.checked)
})

async function init() {
  show(await readEnabled())
  watchEnabled(show)
}

void init()
