import {PULL_PATH, SELECTORS} from '../selectors'
import {readReviewed, writeReviewed, type PullId} from '../reviewed'

function currentPull(): PullId | null {
  const match = location.pathname.match(PULL_PATH)

  return match ? {owner: match[1], repo: match[2], number: match[3]} : null
}

function pathOf(element: Element) {
  for (const name of SELECTORS.pathAttributes) {
    const value = element.getAttribute(name)

    if (value) return value
  }

  return null
}

function changedFiles() {
  const files = new Map<string, Element>()

  for (const element of document.querySelectorAll(
    SELECTORS.fileHeaders.join(', ')
  )) {
    const path = pathOf(element)

    if (path && !files.has(path)) files.set(path, element)
  }

  return files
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
  const panel = el('aside')
  const head = el('div', 'head')
  const title = el('span', 'title', 'Files to review')
  const count = el('span', 'count')
  const toggle = el('button', '', 'Hide')
  const bar = el('div', 'bar')
  const fill = el('span')
  const list = el('ul')
  const empty = el(
    'p',
    'empty',
    'Open the Files changed tab to list the files in this pull request.'
  )
  const foot = el('div', 'foot')
  const clear = el('button', '', 'Clear reviewed')

  panel.id = 'pull-request-helper'
  panel.setAttribute('aria-label', 'Pull Request Helper')
  bar.append(fill)
  head.append(title, count, toggle)
  foot.append(clear)
  panel.append(head, bar, list, empty, foot)

  let pull: PullId | null = null
  let reviewed = new Set<string>()
  let files = new Map<string, Element>()
  let signature = ''

  function render() {
    const paths = [...files.keys()]
    const done = paths.filter((path) => reviewed.has(path)).length

    count.textContent = paths.length ? `${done} of ${paths.length}` : ''
    fill.style.width = paths.length ? `${(done / paths.length) * 100}%` : '0'
    empty.hidden = paths.length > 0
    list.hidden = paths.length === 0
    foot.hidden = reviewed.size === 0
    list.replaceChildren(
      ...paths.map((path) => {
        const item = el('li', reviewed.has(path) ? 'done' : '')
        const label = el('label')
        const box = el('input')
        const name = el('span', 'path')
        const jump = el('button', 'jump', 'Go')

        box.type = 'checkbox'
        box.checked = reviewed.has(path)
        box.addEventListener('change', async () => {
          if (!pull) return

          if (box.checked) reviewed.add(path)
          else reviewed.delete(path)
          await writeReviewed(pull, reviewed)
          render()
        })
        name.append(el('bdi', '', path))
        name.title = path
        jump.type = 'button'
        jump.setAttribute('aria-label', `Go to ${path}`)
        jump.addEventListener('click', (event) => {
          event.preventDefault()
          files.get(path)?.scrollIntoView({behavior: 'smooth', block: 'start'})
        })
        label.append(box, name, jump)
        item.append(label)

        return item
      })
    )
  }

  async function sync() {
    const next = currentPull()

    if (!next) {
      panel.remove()
      pull = null
      signature = ''
      return
    }

    if (!panel.isConnected) document.body.append(panel)

    files = changedFiles()

    const nextSignature = `${next.owner}/${next.repo}#${next.number}|${[...files.keys()].join('|')}`

    if (nextSignature === signature) return

    signature = nextSignature
    pull = next
    reviewed = await readReviewed(next)
    render()
  }

  toggle.addEventListener('click', () => {
    const collapsed = panel.classList.toggle('collapsed')

    toggle.textContent = collapsed ? 'Show' : 'Hide'
  })
  clear.addEventListener('click', async () => {
    if (!pull) return

    reviewed.clear()
    await writeReviewed(pull, reviewed)
    render()
  })

  let queued = false
  const observer = new MutationObserver((records) => {
    if (queued || records.every((r) => panel.contains(r.target))) return

    queued = true
    window.setTimeout(() => {
      queued = false
      void sync()
    }, 500)
  })

  observer.observe(document.body, {childList: true, subtree: true})
  void sync()

  return () => {
    observer.disconnect()
    panel.remove()
  }
}
