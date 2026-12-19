import {ask} from '../anthropic'
import {readActivePage, type PageText} from '../page'
import {readSettings} from '../settings'

const SYSTEM =
  'You help a person understand the web page they are reading. Use only the page text you are given. Answer briefly and plainly, and say so when the page does not hold the answer.'

const SUMMARIZE_PROMPT =
  'Summarize this page in a short paragraph, then list its three most important points.'

const summarize = document.querySelector<HTMLButtonElement>('#summarize')!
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
  summarize.disabled = busy
  askButton.disabled = busy
}

function buildPrompt(page: PageText, request: string) {
  return `Page: ${page.title}\nURL: ${page.url}\n\n${page.text}\n\n${request}`
}

async function run(request: string, label: string) {
  const settings = await readSettings()

  if (!settings.apiKey) {
    setup.hidden = false
    return
  }

  setBusy(true)
  status.textContent = 'Reading the page...'

  try {
    const page = await readActivePage()

    status.textContent = 'Thinking...'

    const text = await ask(
      settings.apiKey,
      settings.model,
      SYSTEM,
      buildPrompt(page, request)
    )

    kept = [{source: page.title || page.url, request: label, text}, ...kept].slice(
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

summarize.addEventListener('click', () => void run(SUMMARIZE_PROMPT, 'Summary'))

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
