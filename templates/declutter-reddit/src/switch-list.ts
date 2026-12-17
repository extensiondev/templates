import {
  SWITCHES,
  SWITCH_KEYS,
  writeSetting,
  type Settings,
  type SwitchKey
} from './settings'

export function mountSwitches(list: HTMLUListElement) {
  const inputs = new Map<SwitchKey, HTMLInputElement>()

  for (const key of SWITCH_KEYS) {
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
    list.append(item)
    inputs.set(key, input)
  }

  return (settings: Settings) => {
    for (const [key, input] of inputs) {
      input.checked = settings[key]
      input.disabled = false
    }
  }
}
