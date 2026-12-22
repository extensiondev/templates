import {MAX_NODES, readTrail, writeTrail, type Trail} from './trail'

type SidebarAction = {toggle: () => Promise<void>}

const firefoxSidebar = (
  globalThis as {browser?: {sidebarAction?: SidebarAction}}
).browser?.sidebarAction

chrome.action.onClicked.addListener((tab) => {
  if (chrome.sidePanel) {
    void chrome.sidePanel.open({windowId: tab.windowId})
  } else {
    void firefoxSidebar?.toggle()
  }
})

const FOLLOWED = new Set(['link', 'form_submit'])

let queue: Promise<void> = Promise.resolve()

function update(change: (trail: Trail) => boolean | void) {
  queue = queue
    .then(async () => {
      const trail = await readTrail()

      if (change(trail) !== false) await writeTrail(trail)
    })
    .catch(() => {})
}

function isWebPage(url: string) {
  return /^https?:\/\//.test(url)
}

chrome.tabs.onCreated.addListener((tab) => {
  if (!tab.id || !tab.openerTabId) return

  const tabId = String(tab.id)
  const opener = String(tab.openerTabId)

  update((trail) => {
    const parent = trail.current[opener]

    if (parent === undefined) return false
    trail.pendingParent[tabId] = parent
  })
})

chrome.webNavigation.onCommitted.addListener((details) => {
  if (details.frameId !== 0 || !isWebPage(details.url)) return

  const tabId = String(details.tabId)
  const backOrForward = details.transitionQualifiers.includes('forward_back')

  update((trail) => {
    if (trail.paused) return false

    const here = trail.nodes.find((node) => node.id === trail.current[tabId])

    if (details.transitionType === 'reload' || here?.url === details.url) return false

    const parent =
      trail.pendingParent[tabId] ??
      (FOLLOWED.has(details.transitionType) && here ? here.id : null)

    if (backOrForward || parent === null) {
      const known = [...trail.nodes].reverse().find((node) => node.url === details.url)

      if (known) {
        trail.current[tabId] = known.id
        delete trail.pendingParent[tabId]
        return
      }
    }
    const node = {
      id: trail.nextId,
      url: details.url,
      title: details.url,
      parent,
      at: Date.now()
    }

    trail.nextId += 1
    trail.nodes.push(node)
    trail.current[tabId] = node.id
    delete trail.pendingParent[tabId]

    if (trail.nodes.length > MAX_NODES) trail.nodes.splice(0, trail.nodes.length - MAX_NODES)
  })
})

chrome.tabs.onUpdated.addListener((tabId, change) => {
  if (!change.title) return

  const title = change.title

  update((trail) => {
    const node = trail.nodes.find((entry) => entry.id === trail.current[String(tabId)])

    if (!node || node.title === title) return false
    node.title = title
  })
})

chrome.tabs.onRemoved.addListener((tabId) => {
  update((trail) => {
    delete trail.current[String(tabId)]
    delete trail.pendingParent[String(tabId)]
  })
})
