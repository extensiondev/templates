import {ask} from '../anthropic'
import {readActiveCode, type Code} from '../code'
import {readSettings} from '../settings'

const SYSTEM =
  'You explain code to a developer who is reading it for the first time. Use only the code you are given. Explain what it does and how it works; do not review it, grade it or suggest changes unless asked. Say so when the code shown does not hold the answer.'

const EXPLAIN_PROMPT = [
  'Explain this code under these three headings, each on its own line:',
  'What it does: two or three sentences.',
  'How it works: the main parts in the order they run, one line each.',
  'Good to know: names, inputs or side effects a newcomer should notice first.'
].join('\n')

const KIND_LABEL: Record<Code['kind'], string> = {
  selection: 'Selected code',
  file: 'File',
  diff: 'Changed files of a pull request',
  page: 'Page text'
}

const explain = document.querySelector<HTMLButtonElement>('#explain')!
const form = document.querySelector<HTMLFormElement>('#question-form')!
const question = document.querySelector<HTMLTextAreaElement>('#question')!
const askButton = document.querySelector<HTMLButtonElement>('#ask')!
const status = document.querySelector<HTMLParagraphElement>('#status')!
const setup = document.querySelector<HTMLParagraphElement>('#setup')!
const answerSection = document.querySelector<HTMLElement>('#answer-section')!
const answers = document.querySelector<HTMLOListElement>('#answers')!
const clear = document.querySelector<HTMLButtonElement>('#clear')!

type Answer = {source: string; request: string; text: string}

const KEPT_ANSWERS = 10

let kept: Answer[] = []

function renderAnswers() {
  answers.replaceChildren(
    ...kept.map((entry) => {
      const item = document.createElement('li')
      const source = document.createElement('p')
      const request = document.createElement('p')
      const text = document.createElement('div')

      source.className = 'source'
      source.textContent = entry.source
      request.className = 'request'
      request.textContent = entry.request
      text.className = 'answer'
      text.textContent = entry.text
      item.append(source, request, text)

      return item
    })
  )
  answerSection.hidden = kept.length === 0
}

async function loadAnswers() {
  const stored = await chrome.storage.local.get('answers')

  kept = Array.isArray(stored.answers) ? stored.answers : []
  renderAnswers()
}

clear.addEventListener('click', async () => {
  kept = []
  renderAnswers()
  await chrome.storage.local.remove('answers')
})

function openOptions() {
  void chrome.runtime.openOptionsPage()
}

document.querySelector('#settings')!.addEventListener('click', openOptions)
document.querySelector('#open-options')!.addEventListener('click', openOptions)

function setBusy(busy: boolean) {
  explain.disabled = busy
  askButton.disabled = busy
}

function buildPrompt(code: Code, request: string) {
  const where = code.path ? `Path: ${code.path}\n` : ''

  return `${KIND_LABEL[code.kind]} from ${code.url}\n${where}\n${code.text}\n\n${request}`
}

async function run(request: string, label: string) {
  const settings = await readSettings()

  if (!settings.apiKey) {
    setup.hidden = false
    return
  }

  setBusy(true)
  status.textContent = 'Reading the code...'

  try {
    const code = await readActiveCode()

    status.textContent = 'Thinking...'

    const text = await ask(
      settings.apiKey,
      settings.model,
      SYSTEM,
      buildPrompt(code, request)
    )

    kept = [{source: code.path || code.title || code.url, request: label, text}, ...kept].slice(
      0,
      KEPT_ANSWERS
    )
    renderAnswers()
    await chrome.storage.local.set({answers: kept})
    status.textContent = ''
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : String(error)
  } finally {
    setBusy(false)
  }
}

explain.addEventListener('click', () => void run(EXPLAIN_PROMPT, 'Explanation'))

form.addEventListener('submit', (event) => {
  event.preventDefault()

  const text = question.value.trim()

  if (text) void run(`Question: ${text}`, text)
})

question.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    form.requestSubmit()
  }
})

async function refreshSetup() {
  const settings = await readSettings()

  setup.hidden = Boolean(settings.apiKey)
}

chrome.storage.onChanged.addListener((changes) => {
  if ('settings' in changes) void refreshSetup()
})
void refreshSetup()
void loadAnswers()
