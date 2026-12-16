import {SKIP_SELECTOR, findMatches} from '../patterns'
import {ENABLED_BY_DEFAULT, readEnabled, watchEnabled} from '../settings'

const MASK_CLASS = 'hide-private-data-mask'
const STYLE_ID = 'hide-private-data-style'
const RESCAN_DELAY_MS = 150

const CSS = `
.${MASK_CLASS} {
  -webkit-text-fill-color: transparent !important;
  text-shadow: none !important;
  background-image: linear-gradient(currentColor, currentColor) !important;
  background-size: 100% 0.9em !important;
  background-repeat: no-repeat !important;
  background-position: 0 60% !important;
  -webkit-box-decoration-break: clone !important;
  box-decoration-break: clone !important;
  user-select: none !important;
}
`

let enabled = false
let observer: MutationObserver | null = null
let pending = new Set<Node>()
let timer: number | undefined

function mountStyle() {
  const existing = document.getElementById(STYLE_ID)

  if (existing) return existing

  const style = document.createElement('style')

  style.id = STYLE_ID
  style.textContent = CSS
  document.documentElement.append(style)

  return style
}

function isSkipped(node: Text) {
  const parent = node.parentElement

  if (!parent) return true
  if (parent.closest(`.${MASK_CLASS}`)) return true

  return parent.closest(SKIP_SELECTOR) !== null
}

function textNodesIn(root: Node): Text[] {
  if (root.nodeType === Node.TEXT_NODE) return [root as Text]
  if (!(root instanceof Element || root instanceof DocumentFragment)) return []

  const nodes: Text[] = []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    nodes.push(node as Text)
  }

  return nodes
}

function maskTextNode(node: Text) {
  const text = node.nodeValue ?? ''

  if (text.trim().length < 6 || isSkipped(node)) return

  const matches = findMatches(text)

  for (let i = matches.length - 1; i >= 0; i--) {
    const {start, end, kind} = matches[i]
    const value = node.splitText(start)

    value.splitText(end - start)

    const mask = document.createElement('span')

    mask.className = MASK_CLASS
    mask.dataset.kind = kind
    value.replaceWith(mask)
    mask.append(value)
  }
}

function withObserverPaused(work: () => void) {
  observer?.disconnect()
  work()
  observe()
}

function scan(root: Node) {
  withObserverPaused(() => {
    for (const node of textNodesIn(root)) maskTextNode(node)
  })
}

function unmaskAll() {
  const parents = new Set<Node>()

  for (const mask of document.querySelectorAll(`.${MASK_CLASS}`)) {
    const parent = mask.parentNode

    if (!parent) continue

    mask.replaceWith(document.createTextNode(mask.textContent ?? ''))
    parents.add(parent)
  }

  for (const parent of parents) parent.normalize()
}

function flush() {
  timer = undefined

  const roots = [...pending]

  pending = new Set()

  for (const root of roots) {
    if (root.isConnected) scan(root)
  }
}

function onMutations(records: MutationRecord[]) {
  for (const record of records) {
    if (record.type === 'characterData') pending.add(record.target)

    for (const node of record.addedNodes) pending.add(node)
  }

  if (timer === undefined) timer = window.setTimeout(flush, RESCAN_DELAY_MS)
}

function observe() {
  if (!enabled) return

  observer ??= new MutationObserver(onMutations)
  observer.observe(document.documentElement, {
    childList: true,
    characterData: true,
    subtree: true
  })
}

function scanWhenReady() {
  if (document.body) scan(document.body)
}

function apply(next: boolean) {
  if (next === enabled) return

  enabled = next

  if (enabled) {
    observe()
    scanWhenReady()
    return
  }

  observer?.disconnect()
  window.clearTimeout(timer)
  timer = undefined
  pending.clear()
  unmaskAll()
}

export default function initial() {
  const style = mountStyle()
  const onReady = () => {
    if (enabled) scanWhenReady()
  }

  document.addEventListener('DOMContentLoaded', onReady)
  apply(ENABLED_BY_DEFAULT)
  void readEnabled().then(apply)

  const stopWatching = watchEnabled(apply)

  return () => {
    stopWatching()
    document.removeEventListener('DOMContentLoaded', onReady)
    apply(false)
    style.remove()
  }
}
