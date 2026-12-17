import {
  LIST_NAMES,
  cleanDomain,
  cleanKeyword,
  readLists,
  watchLists,
  writeList,
  type ListName,
  type Lists
} from '../settings'

type ListCopy = {
  title: string
  hint: string
  placeholder: string
  empty: string
  clean: (value: string) => string
}

const COPY: Record<ListName, ListCopy> = {
  mutedKeywords: {
    title: 'Muted keywords',
    hint: 'Stories whose title contains one of these words are hidden from the story lists.',
    placeholder: 'crypto',
    empty: 'No muted keywords yet.',
    clean: cleanKeyword
  },
  mutedDomains: {
    title: 'Muted domains',
    hint: 'Stories from these sites are hidden. A domain covers its subdomains, and github.com/name covers one account.',
    placeholder: 'example.com',
    empty: 'No muted domains yet.',
    clean: cleanDomain
  },
  watchedKeywords: {
    title: 'Watched keywords',
    hint: 'Stories whose title contains one of these words are highlighted.',
    placeholder: 'rust',
    empty: 'No watched keywords yet.',
    clean: cleanKeyword
  }
}

const container = document.getElementById('lists') as HTMLDivElement
const items = new Map<ListName, HTMLUListElement>()

let lists: Lists = {mutedKeywords: [], mutedDomains: [], watchedKeywords: []}

function sameItem(a: string, b: string) {
  return a.toLowerCase() === b.toLowerCase()
}

async function add(name: ListName, value: string) {
  const item = COPY[name].clean(value)

  if (!item || lists[name].some((existing) => sameItem(existing, item))) return

  await writeList(name, [...lists[name], item])
}

async function remove(name: ListName, item: string) {
  await writeList(
    name,
    lists[name].filter((existing) => existing !== item)
  )
}

function renderList(name: ListName) {
  const list = items.get(name)

  if (!list) return

  if (lists[name].length === 0) {
    const empty = document.createElement('li')

    empty.className = 'empty'
    empty.textContent = COPY[name].empty
    list.replaceChildren(empty)
    return
  }

  list.replaceChildren(
    ...lists[name].map((item) => {
      const row = document.createElement('li')
      const text = document.createElement('span')
      const button = document.createElement('button')

      text.textContent = item
      button.type = 'button'
      button.className = 'remove'
      button.textContent = 'Remove'
      button.setAttribute('aria-label', `Remove ${item}`)
      button.addEventListener('click', () => void remove(name, item))
      row.append(text, button)

      return row
    })
  )
}

function buildSection(name: ListName) {
  const copy = COPY[name]
  const section = document.createElement('section')
  const heading = document.createElement('h2')
  const hint = document.createElement('p')
  const form = document.createElement('form')
  const input = document.createElement('input')
  const button = document.createElement('button')
  const list = document.createElement('ul')
  const inputId = `${name}-input`

  heading.textContent = copy.title
  hint.className = 'hint'
  hint.textContent = copy.hint
  input.id = inputId
  input.type = 'text'
  input.placeholder = copy.placeholder
  input.spellcheck = false
  input.setAttribute('aria-label', `Add to ${copy.title.toLowerCase()}`)
  button.type = 'submit'
  button.textContent = 'Add'
  form.append(input, button)
  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    await add(name, input.value)
    input.value = ''
    input.focus()
  })
  section.append(heading, hint, form, list)
  items.set(name, list)

  return section
}

function render(next: Lists) {
  lists = next

  for (const name of LIST_NAMES) renderList(name)
}

container.append(...LIST_NAMES.map(buildSection))
void readLists().then(render)
watchLists(render)
