import {PROVIDERS, ask, type Message} from '../providers'
import {readSettings} from '../settings'
import {readActivePage} from '../page'

const SYSTEM =
  'You are a helpful assistant inside a browser side panel. Answer briefly and plainly.'

const form = document.querySelector<HTMLFormElement>('#composer')!
const prompt = document.querySelector<HTMLTextAreaElement>('#prompt')!
const includePage = document.querySelector<HTMLInputElement>('#include-page')!
const list = document.querySelector<HTMLOListElement>('#messages')!
const status = document.querySelector<HTMLSpanElement>('#status')!
const send = document.querySelector<HTMLButtonElement>('#send')!
const setup = document.querySelector<HTMLParagraphElement>('#setup')!

const history: Message[] = []

function openOptions() {
  void chrome.runtime.openOptionsPage()
}

document.querySelector('#settings')!.addEventListener('click', openOptions)
document.querySelector('#open-options')!.addEventListener('click', openOptions)

function show(role: Message['role'] | 'note', text: string) {
  const item = document.createElement('li')

  item.className = role
  item.textContent = text
  list.append(item)
  item.scrollIntoView({block: 'end'})
}

async function refreshSetup() {
  const settings = await readSettings()

  setup.hidden = Boolean(settings.apiKey)
  status.textContent = settings.apiKey ? PROVIDERS[settings.provider].label : ''
}

form.addEventListener('submit', async (event) => {
  event.preventDefault()

  const question = prompt.value.trim()
  const settings = await readSettings()

  if (!question) return
  if (!settings.apiKey) {
    setup.hidden = false
    return
  }

  let content = question

  send.disabled = true
  status.textContent = 'Thinking...'

  try {
    if (includePage.checked) {
      const page = await readActivePage()

      content = `Page: ${page.title}\nURL: ${page.url}\n\n${page.text}\n\nQuestion: ${question}`
      show('note', `Included: ${page.title}`)
      includePage.checked = false
    }

    show('user', question)
    prompt.value = ''
    history.push({role: 'user', content})

    const answer = await ask(
      settings.provider,
      settings.apiKey,
      settings.model,
      SYSTEM,
      history
    )

    history.push({role: 'assistant', content: answer})
    show('assistant', answer)
    status.textContent = PROVIDERS[settings.provider].label
  } catch (error) {
    status.textContent = ''
    show('note', error instanceof Error ? error.message : String(error))
  } finally {
    send.disabled = false
  }
})

prompt.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    form.requestSubmit()
  }
})

chrome.storage.onChanged.addListener(() => void refreshSetup())
void refreshSetup()
