const BADGE_COLOR = '#1f7a5a'

async function showCount(closedTabId) {
  const tabs = await chrome.tabs.query({lastFocusedWindow: true})
  const count = tabs.filter((tab) => tab.id !== closedTabId).length

  await chrome.action.setBadgeBackgroundColor({color: BADGE_COLOR})
  await chrome.action.setBadgeText({text: String(count)})
}

chrome.tabs.onCreated.addListener(() => showCount())
chrome.tabs.onRemoved.addListener((tabId) => showCount(tabId))
chrome.tabs.onAttached.addListener(() => showCount())
chrome.tabs.onDetached.addListener(() => showCount())
chrome.windows.onFocusChanged.addListener(() => showCount())
chrome.runtime.onStartup.addListener(() => showCount())
chrome.runtime.onInstalled.addListener(() => showCount())
