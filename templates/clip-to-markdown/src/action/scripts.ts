import {clipTab} from '../clip'
import {fileName, withSource, type Clip, type Scope} from '../markdown'

const output = document.querySelector<HTMLTextAreaElement>('#output')!
const status = document.querySelector<HTMLSpanElement>('#status')!
const radios = document.querySelectorAll<HTMLInputElement>('input[name="scope"]')

let tabId = 0
let clip: Clip | null = null

async function load(scope: Scope) {
  for (const radio of radios) radio.checked = radio.value === scope

  try {
    clip = await clipTab(tabId, scope)

    if (scope === 'selection' && !clip.markdown) return load('article')

    output.value = scope === 'article' ? withSource(clip) : clip.markdown
    status.textContent = `${output.value.length} characters`
  } catch (error) {
    output.value = ''
    status.textContent = 'This page cannot be clipped.'
  }
}

for (const radio of radios) {
  radio.addEventListener('change', () => void load(radio.value as Scope))
}

document.querySelector('#copy')!.addEventListener('click', async () => {
  await navigator.clipboard.writeText(output.value)
  status.textContent = 'Copied.'
})

document.querySelector('#download')!.addEventListener('click', () => {
  const link = document.createElement('a')

  link.href = URL.createObjectURL(new Blob([output.value], {type: 'text/markdown'}))
  link.download = fileName(clip?.title ?? 'clip')
  link.click()
  URL.revokeObjectURL(link.href)
  status.textContent = 'Saved.'
})

async function init() {
  const [tab] = await chrome.tabs.query({active: true, currentWindow: true})

  tabId = tab?.id ?? 0
  await load('selection')
}

void init()
