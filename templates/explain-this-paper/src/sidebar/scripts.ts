import {ask} from '../anthropic'
import {readActivePaper, type Paper} from '../paper'
import {readSettings} from '../settings'

const SYSTEM =
  'You explain research papers to a curious reader who is not an expert in the field. Use only the paper text you are given. Write plainly, define jargon the first time it appears, and say so when the text does not hold the answer.'

const EXPLAIN_PROMPT = [
  'Explain this paper under these four headings, each on its own line:',
  'In plain words: two or three sentences a newcomer can follow.',
  'Key terms: up to five terms from the paper, each with a one-line meaning.',
  'Method: how the authors did it, in a short paragraph.',
  "What's new: what the paper claims it adds, and the main limit it admits."
].join('\n')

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

function buildPrompt(paper: Paper, request: string) {
  return [
    `Title: ${paper.title}`,
    `URL: ${paper.url}`,
    paper.authors ? `Authors: ${paper.authors}` : '',
    paper.abstract ? `Abstract: ${paper.abstract}` : '',
    '',
    paper.body,
    '',
    request
  ]
    .filter((line, index) => line || index > 3)
    .join('\n')
}

async function run(request: string, label: string) {
  const settings = await readSettings()

  if (!settings.apiKey) {
    setup.hidden = false
    return
  }

  setBusy(true)
  status.textContent = 'Reading the paper...'

  try {
    const paper = await readActivePaper()

    status.textContent = 'Thinking...'

    const text = await ask(
      settings.apiKey,
      settings.model,
      SYSTEM,
      buildPrompt(paper, request)
    )

    kept = [{source: paper.title || paper.url, request: label, text}, ...kept].slice(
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
