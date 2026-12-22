import {countFor, keysFor, readNotes} from './notes'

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

void chrome.action.setBadgeBackgroundColor({color: '#1a73e8'})

async function badge(tabId: number, url: string | undefined) {
  const count = countFor(await readNotes(), keysFor(url))

  await chrome.action.setBadgeText({tabId, text: count ? String(count) : ''})
}

async function badgeAll() {
  const tabs = await chrome.tabs.query({})

  await Promise.all(tabs.map((tab) => (tab.id ? badge(tab.id, tab.url) : null)))
}

chrome.tabs.onUpdated.addListener((tabId, change, tab) => {
  if (change.url || change.status === 'complete') void badge(tabId, tab.url)
})

chrome.storage.onChanged.addListener((changes) => {
  if ('notes' in changes) void badgeAll()
})

chrome.runtime.onStartup.addListener(() => void badgeAll())
chrome.runtime.onInstalled.addListener(() => void badgeAll())
