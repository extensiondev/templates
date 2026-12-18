import {SITES, type SiteId} from './selectors'

export type Ticket = {
  key: string
  title: string
  status: string
  assignee: string
  url: string
}

export function siteFor(hostname: string): SiteId | null {
  for (const id of Object.keys(SITES) as SiteId[]) {
    if (SITES[id].host.test(hostname)) return id
  }

  return null
}

function textOf(selectors: string[]) {
  for (const selector of selectors) {
    const element = document.querySelector(selector)

    if (!element) continue

    const raw =
      element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement
        ? element.value
        : element.textContent ?? ''
    const text = raw.replace(/\s+/g, ' ').trim()

    if (text) return text
  }

  return ''
}

export function readTicket(id: SiteId): Ticket | null {
  const site = SITES[id]
  const key = site.keyFromUrl(new URL(location.href)) || textOf(site.key)

  if (!key) return null

  return {
    key: id === 'zendesk' ? `#${key}` : key,
    title: textOf(site.title),
    status: textOf(site.status),
    assignee: textOf(site.assignee),
    url: site.ticketUrl(location.origin, key)
  }
}

export function markdownLink(ticket: Ticket) {
  const label = ticket.title ? `${ticket.key} ${ticket.title}` : ticket.key

  return `[${label.replace(/[[\]]/g, '\\$&')}](${ticket.url})`
}

export function summary(ticket: Ticket) {
  return [
    ticket.title ? `${ticket.key}: ${ticket.title}` : ticket.key,
    `Status: ${ticket.status || 'unknown'}`,
    `Assignee: ${ticket.assignee || 'unassigned'}`,
    ticket.url
  ].join('\n')
}
