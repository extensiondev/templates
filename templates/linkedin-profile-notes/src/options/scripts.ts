import {listNotes, removeNote, watchNotes, type ProfileNote} from '../notes'

const PROFILE_ORIGIN = 'https://www.linkedin.com'

const list = document.querySelector<HTMLUListElement>('#notes')!
const filter = document.querySelector<HTMLInputElement>('#filter')!
const count = document.querySelector<HTMLParagraphElement>('#count')!
const empty = document.querySelector<HTMLParagraphElement>('#empty')!
const exportButton = document.querySelector<HTMLButtonElement>('#export')!

let notes: ProfileNote[] = []

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = '',
  text = ''
) {
  const node = document.createElement(tag)

  if (className) node.className = className
  if (text) node.textContent = text

  return node
}

function matches(note: ProfileNote, query: string) {
  if (!query) return true

  return [note.name, note.path, note.note, ...note.tags]
    .join(' ')
    .toLowerCase()
    .includes(query)
}

function item(note: ProfileNote) {
  const row = el('li')
  const top = el('div', 'row')
  const link = el('a', 'name', note.name || note.path)
  const date = el('span', 'date', new Date(note.updatedAt).toLocaleDateString())
  const remove = el('button', 'secondary', 'Delete')
  const text = el('p', 'text', note.note)
  const tags = el('ul', 'tags')

  link.href = `${PROFILE_ORIGIN}${note.path}`
  link.target = '_blank'
  link.rel = 'noopener'
  remove.type = 'button'
  remove.setAttribute('aria-label', `Delete the note for ${note.name || note.path}`)
  remove.addEventListener('click', () => void removeNote(note.path))
  tags.append(...note.tags.map((tag) => el('li', '', tag)))
  top.append(link, date, remove)
  row.append(top)
  if (note.note) row.append(text)
  if (note.tags.length) row.append(tags)

  return row
}

function render() {
  const query = filter.value.trim().toLowerCase()
  const shown = notes.filter((note) => matches(note, query))

  list.replaceChildren(...shown.map(item))
  empty.hidden = notes.length > 0
  exportButton.disabled = notes.length === 0
  count.textContent = notes.length
    ? `${shown.length} of ${notes.length} profiles`
    : ''
}

async function refresh() {
  notes = await listNotes()
  render()
}

exportButton.addEventListener('click', () => {
  const data = JSON.stringify(
    {exportedAt: new Date().toISOString(), notes},
    null,
    2
  )
  const url = URL.createObjectURL(new Blob([data], {type: 'application/json'}))
  const link = el('a')

  link.href = url
  link.download = `linkedin-profile-notes-${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  URL.revokeObjectURL(url)
})

filter.addEventListener('input', render)
watchNotes(() => void refresh())
void refresh()
