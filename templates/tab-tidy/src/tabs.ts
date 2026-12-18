import {groupBySite, tabUrl} from './sites'

const HOUR = 60 * 60 * 1000

export const AGES = [
  {label: '1 hour', ms: HOUR},
  {label: '1 day', ms: 24 * HOUR},
  {label: '1 week', ms: 7 * 24 * HOUR}
]

export const MIN_TABS_PER_GROUP = 2

const GROUP_COLORS: chrome.tabGroups.ColorEnum[] = [
  'blue',
  'red',
  'yellow',
  'green',
  'pink',
  'purple',
  'cyan',
  'orange'
]

export async function currentTabs(): Promise<chrome.tabs.Tab[]> {
  return chrome.tabs.query({currentWindow: true})
}

function isProtected(tab: chrome.tabs.Tab): boolean {
  return tab.pinned || tab.active
}

function keepFirst(a: chrome.tabs.Tab, b: chrome.tabs.Tab): number {
  return (
    Number(b.active) - Number(a.active) ||
    Number(b.pinned) - Number(a.pinned) ||
    (b.lastAccessed ?? 0) - (a.lastAccessed ?? 0)
  )
}

export function duplicateTabs(tabs: chrome.tabs.Tab[]): chrome.tabs.Tab[] {
  const byUrl = new Map<string, chrome.tabs.Tab[]>()

  for (const tab of tabs) {
    const url = tabUrl(tab)

    if (!url) continue

    const list = byUrl.get(url) ?? []

    list.push(tab)
    byUrl.set(url, list)
  }

  const extra: chrome.tabs.Tab[] = []

  for (const list of byUrl.values()) {
    if (list.length < 2) continue

    const [keep] = [...list].sort(keepFirst)

    for (const tab of list) {
      if (tab !== keep && !isProtected(tab)) extra.push(tab)
    }
  }

  return extra
}

export function staleTabs(
  tabs: chrome.tabs.Tab[],
  maxAgeMs: number,
  now = Date.now()
): chrome.tabs.Tab[] {
  return tabs.filter(
    (tab) =>
      !isProtected(tab) &&
      typeof tab.lastAccessed === 'number' &&
      now - tab.lastAccessed > maxAgeMs
  )
}

function idsOf(tabs: chrome.tabs.Tab[]): number[] {
  return tabs
    .map((tab) => tab.id)
    .filter((id): id is number => typeof id === 'number')
}

export async function closeTabs(tabs: chrome.tabs.Tab[]): Promise<number> {
  const ids = idsOf(tabs)

  if (ids.length) await chrome.tabs.remove(ids)

  return ids.length
}

export function canGroup(): boolean {
  return (
    typeof chrome.tabGroups !== 'undefined' &&
    typeof chrome.tabs.group === 'function'
  )
}

function colorFor(name: string): chrome.tabGroups.ColorEnum {
  let hash = 0

  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0

  return GROUP_COLORS[hash % GROUP_COLORS.length]
}

export async function groupTabsBySite(
  tabs: chrome.tabs.Tab[]
): Promise<number> {
  let grouped = 0

  for (const site of groupBySite(tabs.filter((tab) => !tab.pinned))) {
    const tabIds = idsOf(site.tabs)

    if (tabIds.length < MIN_TABS_PER_GROUP) continue

    const windowId = site.tabs[0].windowId
    const [existing] = await chrome.tabGroups.query({
      windowId,
      title: site.name
    })

    if (existing) {
      await chrome.tabs.group({groupId: existing.id, tabIds})
    } else {
      const groupId = await chrome.tabs.group({
        createProperties: {windowId},
        tabIds
      })

      await chrome.tabGroups.update(groupId, {
        title: site.name,
        color: colorFor(site.name)
      })
    }

    grouped++
  }

  return grouped
}
