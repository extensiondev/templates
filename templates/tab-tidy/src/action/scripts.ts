import {groupBySite, type Site} from '../sites'
import {
  AGES,
  MIN_TABS_PER_GROUP,
  canGroup,
  closeTabs,
  currentTabs,
  duplicateTabs,
  groupTabsBySite,
  staleTabs
} from '../tabs'

function find<T extends HTMLElement>(selector: string, type: new () => T): T {
  const element = document.querySelector(selector)

  if (!(element instanceof type)) throw new Error(`Missing ${selector}`)

  return element
}

const count = find('#count', HTMLElement)
const duplicatesButton = find('#duplicates', HTMLButtonElement)
const groupButton = find('#group', HTMLButtonElement)
const ageSelect = find('#age', HTMLSelectElement)
const staleButton = find('#stale', HTMLButtonElement)
const status = find('#status', HTMLElement)
const sitesList = find('#sites', HTMLUListElement)

const grouping = canGroup()

groupButton.hidden = !grouping

AGES.forEach((age, index) => {
  ageSelect.append(new Option(age.label, String(index)))
})

let tabs: chrome.tabs.Tab[] = []
let busy = false

function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? '' : 's'}`
}

function selectedAge() {
  return AGES[Number(ageSelect.value)] ?? AGES[0]
}

function siteItem(site: Site): HTMLLIElement {
  const item = document.createElement('li')
  const head = document.createElement('div')
  const name = document.createElement('span')
  const total = document.createElement('span')
  const list = document.createElement('ul')

  item.className = 'site'
  head.className = 'site-head'
  name.className = 'site-name'
  name.textContent = site.name
  total.className = 'site-count'
  total.textContent = String(site.tabs.length)
  head.append(name, total)

  for (const tab of site.tabs) {
    const row = document.createElement('li')
    const button = document.createElement('button')

    button.type = 'button'
    button.className = tab.active ? 'tab active' : 'tab'
    button.textContent = tab.title || tab.url || 'Untitled tab'
    button.title = tab.url ?? ''
    button.addEventListener('click', () => {
      if (typeof tab.id !== 'number') return

      void chrome.tabs.update(tab.id, {active: true}).then(() => window.close())
    })
    row.append(button)
    list.append(row)
  }

  item.append(head, list)

  return item
}

function render() {
  const sites = groupBySite(tabs)
  const duplicates = duplicateTabs(tabs).length
  const stale = staleTabs(tabs, selectedAge().ms).length

  count.textContent = `${plural(tabs.length, 'tab')} on ${plural(sites.length, 'site')} in this window.`

  duplicatesButton.textContent = duplicates
    ? `Close ${plural(duplicates, 'duplicate')}`
    : 'No duplicates'
  duplicatesButton.disabled = busy || duplicates === 0
  groupButton.disabled = busy || !grouping
  staleButton.textContent = stale ? `Close ${stale}` : 'None'
  staleButton.disabled = busy || stale === 0

  sitesList.replaceChildren(...sites.map(siteItem))
}

async function refresh() {
  tabs = await currentTabs()
  render()
}

async function run(action: () => Promise<string>) {
  busy = true
  render()

  try {
    status.textContent = await action()
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : String(error)
  } finally {
    busy = false
    await refresh()
  }
}

duplicatesButton.addEventListener('click', () => {
  void run(async () => {
    const closed = await closeTabs(duplicateTabs(tabs))

    return `Closed ${plural(closed, 'duplicate tab')}.`
  })
})

groupButton.addEventListener('click', () => {
  void run(async () => {
    const grouped = await groupTabsBySite(tabs)

    return grouped
      ? `Grouped ${plural(grouped, 'site')}.`
      : `No site has ${MIN_TABS_PER_GROUP} or more unpinned tabs to group.`
  })
})

staleButton.addEventListener('click', () => {
  const age = selectedAge()

  void run(async () => {
    const closed = await closeTabs(staleTabs(tabs, age.ms))

    return `Closed ${plural(closed, 'tab')} not used in ${age.label}.`
  })
})

ageSelect.addEventListener('change', render)

let pending: ReturnType<typeof setTimeout> | undefined

function scheduleRefresh() {
  if (busy) return

  clearTimeout(pending)
  pending = setTimeout(() => void refresh(), 100)
}

chrome.tabs.onCreated.addListener(scheduleRefresh)
chrome.tabs.onRemoved.addListener(scheduleRefresh)
chrome.tabs.onUpdated.addListener(scheduleRefresh)
chrome.tabs.onMoved.addListener(scheduleRefresh)

void refresh()
