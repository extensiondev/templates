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
const source = document.querySelector<HTMLParagraphElement>('#source')!
const answer = document.querySelector<HTMLDivElement>('#answer')!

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

async function run(request: string) {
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

    source.textContent = page.title || page.url
    answer.textContent = text
    answerSection.hidden = false
    status.textContent = ''
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : String(error)
  } finally {
    setBusy(false)
  }
}

summarize.addEventListener('click', () => void run(SUMMARIZE_PROMPT))

form.addEventListener('submit', (event) => {
  event.preventDefault()

  const text = question.value.trim()

  if (text) void run(`Question: ${text}`)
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

chrome.storage.onChanged.addListener(() => void refreshSetup())
void refreshSetup()
