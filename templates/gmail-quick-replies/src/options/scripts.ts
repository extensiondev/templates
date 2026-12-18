import {
  deleteSnippet,
  newSnippet,
  readSnippets,
  saveSnippet,
  watchSnippets,
  type Snippet
} from '../snippets'

function find<T extends HTMLElement>(selector: string, type: new () => T): T {
  const element = document.querySelector(selector)

  if (!(element instanceof type)) throw new Error(`Missing ${selector}`)

  return element
}

const form = find('#add', HTMLFormElement)
const title = find('#title', HTMLInputElement)
const body = find('#body', HTMLTextAreaElement)
const status = find('#status', HTMLElement)
const list = find('#snippets', HTMLUListElement)
const empty = find('#empty', HTMLElement)

function row(snippet: Snippet) {
  const item = document.createElement('li')
  const name = document.createElement('input')
  const text = document.createElement('textarea')
  const actions = document.createElement('div')
  const save = document.createElement('button')
  const remove = document.createElement('button')

  name.value = snippet.title
  name.maxLength = 80
  name.setAttribute('aria-label', 'Title')
  text.value = snippet.body
  text.rows = 3
  text.setAttribute('aria-label', 'Text')
  actions.className = 'row'
  save.type = 'button'
  save.textContent = 'Save'
  remove.type = 'button'
  remove.className = 'secondary'
  remove.textContent = 'Delete'

  save.addEventListener('click', async () => {
    if (!name.value.trim() || !text.value) return

    await saveSnippet({...snippet, title: name.value.trim(), body: text.value})
    status.textContent = 'Saved.'
  })
  remove.addEventListener('click', () => void deleteSnippet(snippet.id))

  actions.append(save, remove)
  item.append(name, text, actions)

  return item
}

function show(snippets: Snippet[]) {
  list.replaceChildren(...snippets.map(row))
  empty.hidden = snippets.length > 0
}

form.addEventListener('submit', async (event) => {
  event.preventDefault()

  try {
    await saveSnippet(newSnippet(title.value.trim(), body.value))
    form.reset()
    status.textContent = 'Added.'
  } catch (error) {
    status.textContent =
      error instanceof Error ? error.message : 'Could not save the snippet.'
  }
})

async function init() {
  show(await readSnippets())
  watchSnippets(show)
}

void init()
