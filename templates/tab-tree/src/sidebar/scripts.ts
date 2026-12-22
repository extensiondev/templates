import {buildTree, descendants, type TabNode} from '../tree'

const tree = document.querySelector<HTMLUListElement>('#tree')!
const count = document.querySelector<HTMLSpanElement>('#count')!

let collapsed = new Set<number>()

function row(node: TabNode): HTMLLIElement {
  const {tab} = node
  const id = tab.id!
  const item = document.createElement('li')
  const line = document.createElement('div')
  const toggle = document.createElement('button')
  const open = document.createElement('button')
  const icon = document.createElement('img')
  const title = document.createElement('span')
  const close = document.createElement('button')
  const folded = collapsed.has(id)

  line.className = tab.active ? 'line active' : 'line'
  toggle.className = 'toggle'
  toggle.type = 'button'
  toggle.textContent = node.children.length ? (folded ? '▸' : '▾') : ''
  toggle.disabled = !node.children.length
  toggle.ariaLabel = folded ? 'Expand' : 'Collapse'
  toggle.addEventListener('click', () => void setCollapsed(id, !folded))

  icon.className = 'favicon'
  icon.alt = ''
  icon.width = 16
  icon.height = 16
  if (tab.favIconUrl && /^https?:|^data:/.test(tab.favIconUrl)) icon.src = tab.favIconUrl
  else icon.style.visibility = 'hidden'

  title.textContent = tab.title || tab.url || 'New tab'
  open.className = 'open'
  open.type = 'button'
  open.title = tab.url ?? ''
  open.append(icon, title)
  open.addEventListener('click', () => void chrome.tabs.update(id, {active: true}))

  close.className = 'close'
  close.type = 'button'
  close.title = node.children.length ? 'Close this tab and the tabs it opened' : 'Close tab'
  close.textContent = '×'
  close.addEventListener('click', () => void chrome.tabs.remove([id, ...descendants(node)]))

  line.append(toggle, open, close)
  item.append(line)

  if (node.children.length && !folded) {
    const list = document.createElement('ul')

    list.append(...node.children.map(row))
    item.append(list)
  }

  return item
}

async function setCollapsed(id: number, fold: boolean) {
  if (fold) collapsed.add(id)
  else collapsed.delete(id)
  await chrome.storage.local.set({collapsed: [...collapsed]})
  await render()
}

async function render() {
  const tabs = await chrome.tabs.query({currentWindow: true})
  const stored = await chrome.storage.local.get('collapsed')
  const open = new Set(tabs.map((tab) => tab.id))

  collapsed = new Set((stored.collapsed ?? []).filter((id: number) => open.has(id)))
  tree.replaceChildren(...buildTree(tabs).map(row))
  count.textContent = `${tabs.length} tabs`
}

let pending = 0

function rerender() {
  clearTimeout(pending)
  pending = setTimeout(() => void render(), 50) as unknown as number
}

chrome.tabs.onCreated.addListener(rerender)
chrome.tabs.onRemoved.addListener(rerender)
chrome.tabs.onUpdated.addListener(rerender)
chrome.tabs.onActivated.addListener(rerender)
chrome.tabs.onMoved.addListener(rerender)
chrome.tabs.onAttached.addListener(rerender)
chrome.tabs.onDetached.addListener(rerender)
void render()
