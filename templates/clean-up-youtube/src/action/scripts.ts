import {
  SWITCHES,
  SWITCH_KEYS,
  readSettings,
  watchSettings,
  writeSetting,
  type Settings,
  type SwitchKey
} from '../settings'

const list = document.querySelector('#switches')

if (!(list instanceof HTMLUListElement)) {
  throw new Error('Missing the switch list')
}

const inputs = new Map<SwitchKey, HTMLInputElement>()

function addSwitch(key: SwitchKey) {
  const {label, hint} = SWITCHES[key]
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
  input.id = `switch-${key}`
  input.setAttribute('role', 'switch')
  input.disabled = true
  input.addEventListener('change', () => {
    void writeSetting(key, input.checked)
  })

  text.append(title, detail)
  row.append(text, input)
  item.append(row)
  list?.append(item)
  inputs.set(key, input)
}

function show(settings: Settings) {
  for (const [key, input] of inputs) {
    input.checked = settings[key]
    input.disabled = false
  }
}

async function init() {
  for (const key of SWITCH_KEYS) addSwitch(key)

  show(await readSettings())
  watchSettings(show)
}

void init()
