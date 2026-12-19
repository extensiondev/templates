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
const clear = document.querySelector<HTMLButtonElement>('#clear')!

type ChatEntry = {role: Message['role'] | 'note'; text: string; content?: string}

let chat: ChatEntry[] = []

function openOptions() {
  void chrome.runtime.openOptionsPage()
}

document.querySelector('#settings')!.addEventListener('click', openOptions)
document.querySelector('#open-options')!.addEventListener('click', openOptions)

function render(entry: ChatEntry) {
  const item = document.createElement('li')

  item.className = entry.role
  item.textContent = entry.text
  list.append(item)
  item.scrollIntoView({block: 'end'})
}

function history(): Message[] {
  return chat.flatMap((entry) =>
    entry.role === 'note' ? [] : [{role: entry.role, content: entry.content ?? entry.text}]
  )
}

async function show(entry: ChatEntry) {
  chat.push(entry)
  render(entry)
  await chrome.storage.local.set({chat})
}

async function loadChat() {
  const stored = await chrome.storage.local.get('chat')

  chat = Array.isArray(stored.chat) ? stored.chat : []
  list.replaceChildren()
  chat.forEach(render)
  clear.hidden = chat.length === 0
}

clear.addEventListener('click', async () => {
  chat = []
  list.replaceChildren()
  clear.hidden = true
  await chrome.storage.local.remove('chat')
})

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
      await show({role: 'note', text: `Included: ${page.title}`})
      includePage.checked = false
    }

    await show({role: 'user', text: question, content})
    prompt.value = ''
    clear.hidden = false

    const answer = await ask(
      settings.provider,
      settings.apiKey,
      settings.model,
      SYSTEM,
      history()
    )

    await show({role: 'assistant', text: answer})
    status.textContent = PROVIDERS[settings.provider].label
  } catch (error) {
    status.textContent = ''
    render({role: 'note', text: error instanceof Error ? error.message : String(error)})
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

chrome.storage.onChanged.addListener((changes) => {
  if ('settings' in changes) void refreshSetup()
})
void refreshSetup()
void loadChat()
