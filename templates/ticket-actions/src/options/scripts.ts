import type {SiteId} from '../selectors'
import {
  SITE_IDS,
  SWITCHES,
  readSettings,
  watchSettings,
  writeSetting,
  type Settings
} from '../settings'

const list = document.querySelector<HTMLUListElement>('#switches')!
const inputs = new Map<SiteId, HTMLInputElement>()

function addSwitch(id: SiteId) {
  const {label, hint} = SWITCHES[id]
  const item = document.createElement('li')
  const row = document.createElement('label')
  const text = document.createElement('span')
  const title = document.createElement('span')
  const detail = document.createElement('span')
  const input = document.createElement('input')

  row.className = 'row'
  text.className = 'text'
  title.className = 'title'
  title.textContent = label
  detail.className = 'hint'
  detail.textContent = hint
  input.type = 'checkbox'
  input.id = `switch-${id}`
  input.setAttribute('role', 'switch')
  input.disabled = true
  input.addEventListener('change', () => {
    void writeSetting(id, input.checked)
  })

  text.append(title, detail)
  row.append(text, input)
  item.append(row)
  list.append(item)
  inputs.set(id, input)
}

function show(settings: Settings) {
  for (const [id, input] of inputs) {
    input.checked = settings[id]
    input.disabled = false
  }
}

async function init() {
  for (const id of SITE_IDS) addSwitch(id)

  show(await readSettings())
  watchSettings(show)
}

void init()
