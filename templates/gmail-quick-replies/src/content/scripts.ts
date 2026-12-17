import {MAX_CONTAINER_DEPTH, SELECTORS} from '../selectors'
import {
  readSnippets,
  watchSnippets,
  type OpenOptionsMessage,
  type Snippet
} from '../snippets'

const CELL_CLASS = 'quick-replies-cell'
const STYLE_ID = 'quick-replies-style'

const CSS = `
.${CELL_CLASS} { padding: 0 8px; vertical-align: middle; }
.quick-replies-button {
  height: 36px; padding: 0 14px; border: 1px solid #c4c7c5; border-radius: 18px;
  color: #1f1f1f; background: #ffffff; font: 500 14px/1 'Google Sans', Roboto, Arial, sans-serif;
  cursor: pointer; white-space: nowrap;
}
.quick-replies-button:hover { background: #f2f6fc; }
.quick-replies-button:focus-visible { outline: 2px solid #0b57d0; outline-offset: 2px; }
.quick-replies-menu {
  position: fixed; z-index: 2147483647; min-width: 240px; max-width: 360px; max-height: 320px;
  overflow: auto; margin: 0; padding: 6px 0; list-style: none; border-radius: 8px;
  color: #1f1f1f; background: #ffffff; box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
  font: 14px/1.4 'Google Sans', Roboto, Arial, sans-serif;
}
.quick-replies-menu[hidden] { display: none; }
.quick-replies-menu button {
  display: block; width: 100%; padding: 8px 16px; border: 0; text-align: left;
  color: inherit; background: none; font: inherit; cursor: pointer;
}
.quick-replies-menu button:hover, .quick-replies-menu button:focus-visible { background: #f2f6fc; outline: none; }
.quick-replies-menu .quick-replies-preview { display: block; color: #5e5e5e; font-size: 12px;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.quick-replies-menu .quick-replies-empty { padding: 8px 16px; color: #5e5e5e; }
.quick-replies-menu .quick-replies-manage { border-top: 1px solid #e3e3e3; color: #0b57d0; }
`

let snippets: Snippet[] = []
const savedRanges = new WeakMap<Element, Range>()

function bodyOf(node: Node | null) {
  const element = node instanceof Element ? node : node?.parentElement

  return element?.closest(SELECTORS.body) ?? null
}

function findBody(from: Element) {
  let node: Element | null = from

  for (let depth = 0; node && depth < MAX_CONTAINER_DEPTH; depth++) {
    const body = node.querySelector(SELECTORS.body)

    if (body instanceof HTMLElement) return body

    node = node.parentElement
  }

  return null
}

function rememberSelection() {
  const selection = document.getSelection()

  if (!selection?.rangeCount) return

  const body = bodyOf(selection.anchorNode)

  if (body) savedRanges.set(body, selection.getRangeAt(0).cloneRange())
}

function placeCaret(body: HTMLElement) {
  const selection = document.getSelection()
  const saved = savedRanges.get(body)
  const range = saved && body.contains(saved.startContainer) ? saved : null

  body.focus()

  if (!selection) return

  selection.removeAllRanges()

  if (range) {
    selection.addRange(range)
    return
  }

  const end = document.createRange()

  end.selectNodeContents(body)
  end.collapse(false)
  selection.addRange(end)
}

function insert(body: HTMLElement, text: string) {
  placeCaret(body)

  if (document.execCommand('insertText', false, text)) return

  const selection = document.getSelection()
  const range = selection?.rangeCount ? selection.getRangeAt(0) : null

  if (!range) return

  const node = document.createTextNode(text)

  range.deleteContents()
  range.insertNode(node)
  range.setStartAfter(node)
  range.collapse(true)
  body.dispatchEvent(new InputEvent('input', {bubbles: true}))
}

function createMenu() {
  const menu = document.createElement('ul')

  menu.className = 'quick-replies-menu'
  menu.setAttribute('role', 'menu')
  menu.hidden = true
  menu.addEventListener('mousedown', (event) => event.preventDefault())
  document.body.append(menu)

  return menu
}

function menuItem(label: string, onPick: () => void, preview?: string) {
  const item = document.createElement('li')
  const button = document.createElement('button')

  button.type = 'button'
  button.setAttribute('role', 'menuitem')
  button.textContent = label

  if (preview) {
    const line = document.createElement('span')

    line.className = 'quick-replies-preview'
    line.textContent = preview
    button.append(line)
  }

  button.addEventListener('click', onPick)
  item.append(button)

  return item
}

function openMenu(menu: HTMLUListElement, anchor: HTMLElement, body: HTMLElement) {
  menu.replaceChildren()

  for (const snippet of snippets) {
    menu.append(
      menuItem(
        snippet.title,
        () => {
          closeMenu(menu)
          insert(body, snippet.body)
        },
        snippet.body.replace(/\s+/g, ' ')
      )
    )
  }

  if (!snippets.length) {
    const empty = document.createElement('li')

    empty.className = 'quick-replies-empty'
    empty.textContent = 'No snippets yet.'
    menu.append(empty)
  }

  const manage = menuItem('Manage snippets', () => {
    closeMenu(menu)

    const message: OpenOptionsMessage = {type: 'quick-replies:open-options'}

    void chrome.runtime.sendMessage(message)
  })

  manage.firstElementChild?.classList.add('quick-replies-manage')
  menu.append(manage)
  menu.hidden = false

  const rect = anchor.getBoundingClientRect()
  const height = menu.offsetHeight
  const top = rect.top - height - 6

  menu.style.left = `${Math.max(8, rect.left)}px`
  menu.style.top = `${top > 8 ? top : rect.bottom + 6}px`
  menu.querySelector('button')?.focus()
}

function closeMenu(menu: HTMLUListElement) {
  menu.hidden = true
}

function enhance(toolbar: Element, menu: HTMLUListElement) {
  if (toolbar.querySelector(`.${CELL_CLASS}`)) return

  const cell = document.createElement('td')
  const button = document.createElement('button')

  cell.className = CELL_CLASS
  button.type = 'button'
  button.className = 'quick-replies-button'
  button.textContent = 'Quick replies'
  button.setAttribute('aria-haspopup', 'menu')
  button.addEventListener('mousedown', (event) => event.preventDefault())
  button.addEventListener('click', (event) => {
    event.stopPropagation()

    const body = findBody(toolbar)

    if (!body) return
    if (!menu.hidden) return closeMenu(menu)

    openMenu(menu, button, body)
  })
  cell.append(button)

  const send = toolbar.querySelector(SELECTORS.sendCell)

  if (send) send.after(cell)
  else toolbar.prepend(cell)
}

export default function initial() {
  const style = document.createElement('style')

  style.id = STYLE_ID
  style.textContent = CSS
  document.head.append(style)

  const menu = createMenu()
  const scan = () => {
    for (const toolbar of document.querySelectorAll(SELECTORS.toolbar)) {
      enhance(toolbar, menu)
    }
  }

  let queued = false
  const observer = new MutationObserver(() => {
    if (queued) return

    queued = true
    requestAnimationFrame(() => {
      queued = false
      scan()
    })
  })

  const onOutside = (event: Event) => {
    if (!menu.contains(event.target as Node)) closeMenu(menu)
  }
  const onKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape') closeMenu(menu)
  }

  void readSnippets().then((list) => (snippets = list))

  const stopWatching = watchSnippets((list) => (snippets = list))

  document.addEventListener('selectionchange', rememberSelection)
  document.addEventListener('click', onOutside)
  document.addEventListener('keydown', onKey)
  observer.observe(document.body, {childList: true, subtree: true})
  scan()

  return () => {
    observer.disconnect()
    stopWatching()
    document.removeEventListener('selectionchange', rememberSelection)
    document.removeEventListener('click', onOutside)
    document.removeEventListener('keydown', onKey)
    for (const cell of document.querySelectorAll(`.${CELL_CLASS}`)) cell.remove()
    menu.remove()
    style.remove()
  }
}
