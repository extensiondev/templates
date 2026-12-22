import {EMPTY_TRAIL, childrenOf, readTrail, writeTrail, type Trail, type TrailNode} from '../trail'

const tree = document.querySelector<HTMLUListElement>('#tree')!
const empty = document.querySelector<HTMLParagraphElement>('#empty')!
const count = document.querySelector<HTMLSpanElement>('#count')!
const paused = document.querySelector<HTMLInputElement>('#paused')!

let activeNode: number | undefined

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

async function openNode(node: TrailNode) {
  const [open] = await chrome.tabs.query({url: node.url.split('#')[0]})

  if (open?.id) {
    await chrome.tabs.update(open.id, {active: true})
    if (open.windowId) await chrome.windows.update(open.windowId, {focused: true})
  } else {
    await chrome.tabs.create({url: node.url})
  }
}

function branch(trail: Trail, parent: number | null): HTMLLIElement[] {
  return childrenOf(trail, parent).map((node) => {
    const item = document.createElement('li')
    const link = document.createElement('button')
    const title = document.createElement('span')
    const host = document.createElement('span')

    link.type = 'button'
    link.className = node.id === activeNode ? 'node active' : 'node'
    link.title = node.url
    title.className = 'title'
    title.textContent = node.title === node.url ? node.url : node.title
    host.className = 'host'
    host.textContent = hostOf(node.url)
    link.append(title, host)
    link.addEventListener('click', () => void openNode(node))
    item.append(link)

    const children = branch(trail, node.id)

    if (children.length) {
      const list = document.createElement('ul')

      list.append(...children)
      item.append(list)
    }

    return item
  })
}

async function render() {
  const trail = await readTrail()
  const known = new Set(trail.nodes.map((node) => node.id))
  const [tab] = await chrome.tabs.query({active: true, currentWindow: true})

  for (const node of trail.nodes) {
    if (node.parent !== null && !known.has(node.parent)) node.parent = null
  }

  activeNode = tab?.id ? trail.current[String(tab.id)] : undefined
  tree.replaceChildren(...branch(trail, null))
  empty.hidden = trail.nodes.length > 0
  count.textContent = trail.nodes.length ? `${trail.nodes.length} pages` : ''
  paused.checked = trail.paused
}

paused.addEventListener('change', async () => {
  const trail = await readTrail()

  await writeTrail({...trail, paused: paused.checked})
})

document.querySelector('#new-trail')!.addEventListener('click', async () => {
  const trail = await readTrail()

  await writeTrail({...EMPTY_TRAIL, paused: trail.paused})
})

chrome.storage.onChanged.addListener((changes) => {
  if ('trail' in changes) void render()
})
chrome.tabs.onActivated.addListener(() => void render())
void render()
