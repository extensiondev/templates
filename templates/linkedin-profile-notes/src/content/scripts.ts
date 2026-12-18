import {PROFILE_PATH, SELECTORS} from '../selectors'
import {parseTags, readNote, watchNotes, writeNote} from '../notes'

const CARD_ID = 'linkedin-profile-notes'
const SAVE_DELAY_MS = 500

function profilePath(pathname: string) {
  const slug = pathname.match(PROFILE_PATH)?.[1]

  return slug ? `/in/${slug.toLowerCase()}/` : null
}

function displayName() {
  for (const selector of SELECTORS.name) {
    const text = document
      .querySelector(selector)
      ?.textContent?.replace(/\s+/g, ' ')
      .trim()

    if (text) return text
  }

  return ''
}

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

export default function initial() {
  const card = el('aside')
  const head = el('div', 'head')
  const title = el('span', 'title', 'Your private notes')
  const toggle = el('button', '', 'Hide')
  const body = el('div', 'body')
  const note = el('textarea')
  const tags = el('input')
  const chips = el('ul', 'chips')
  const status = el('p', 'status')

  card.id = CARD_ID
  card.setAttribute('aria-label', 'Private notes for this profile')
  toggle.type = 'button'
  note.rows = 5
  note.placeholder = 'Only you can see this. It stays in this browser.'
  note.setAttribute('aria-label', 'Note')
  tags.type = 'text'
  tags.placeholder = 'Tags, comma separated'
  tags.setAttribute('aria-label', 'Tags')
  status.setAttribute('role', 'status')
  head.append(title, toggle)
  body.append(note, tags, chips, status)
  card.append(head, body)

  let path: string | null = null
  let knownName = ''
  let timer: number | undefined

  function showChips() {
    chips.replaceChildren(
      ...parseTags(tags.value).map((tag) => el('li', '', tag))
    )
  }

  async function save() {
    window.clearTimeout(timer)
    timer = undefined

    if (!path) return

    await writeNote(path, knownName, note.value, parseTags(tags.value))
    status.textContent = 'Saved'
  }

  function queueSave() {
    knownName = displayName() || knownName
    status.textContent = 'Saving...'
    window.clearTimeout(timer)
    timer = window.setTimeout(() => void save(), SAVE_DELAY_MS)
  }

  async function load(next: string) {
    const saved = await readNote(next)

    if (path !== next) return

    knownName = saved?.name ?? ''
    note.value = saved?.note ?? ''
    tags.value = saved?.tags.join(', ') ?? ''
    status.textContent = saved
      ? `Last saved ${new Date(saved.updatedAt).toLocaleDateString()}`
      : ''
    showChips()
  }

  async function sync() {
    const next = profilePath(location.pathname)

    if (next === path) return
    if (timer !== undefined) await save()

    path = next
    knownName = ''

    if (!path) {
      card.remove()
      return
    }

    if (!card.isConnected) document.body.append(card)
    await load(path)
  }

  note.addEventListener('input', queueSave)
  tags.addEventListener('input', () => {
    showChips()
    queueSave()
  })
  toggle.addEventListener('click', () => {
    const collapsed = card.classList.toggle('collapsed')

    toggle.textContent = collapsed ? 'Show' : 'Hide'
  })

  const stopWatching = watchNotes((paths) => {
    if (!path || !paths.includes(path) || timer !== undefined) return
    if (card.contains(document.activeElement)) return

    void load(path)
  })

  let queued = false
  const observer = new MutationObserver(() => {
    if (queued) return

    queued = true
    window.setTimeout(() => {
      queued = false
      void sync()
    }, 300)
  })

  observer.observe(document.body, {childList: true, subtree: true})
  window.addEventListener('pagehide', save)
  void sync()

  return () => {
    stopWatching()
    observer.disconnect()
    window.removeEventListener('pagehide', save)
    if (timer !== undefined) void save()
    card.remove()
  }
}
