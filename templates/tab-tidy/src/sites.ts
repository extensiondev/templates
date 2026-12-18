export const BROWSER_PAGES = 'Browser pages'

export const LOCAL_FILES = 'Local files'

export type Site = {
  name: string
  tabs: chrome.tabs.Tab[]
}

export function tabUrl(tab: chrome.tabs.Tab): string {
  return tab.url || tab.pendingUrl || ''
}

export function siteOf(url: string): string {
  let parsed: URL

  try {
    parsed = new URL(url)
  } catch {
    return BROWSER_PAGES
  }

  if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
    return parsed.hostname.replace(/^www\./, '')
  }

  if (parsed.protocol === 'file:') return LOCAL_FILES

  return BROWSER_PAGES
}

export function groupBySite(tabs: chrome.tabs.Tab[]): Site[] {
  const bySite = new Map<string, chrome.tabs.Tab[]>()

  for (const tab of tabs) {
    const name = siteOf(tabUrl(tab))
    const list = bySite.get(name) ?? []

    list.push(tab)
    bySite.set(name, list)
  }

  return [...bySite]
    .map(([name, siteTabs]) => ({name, tabs: siteTabs}))
    .sort(
      (a, b) => b.tabs.length - a.tabs.length || a.name.localeCompare(b.name)
    )
}
