import {readSettings, watchSettings, type Settings} from '../settings'
import {markdownLink, readTicket, siteFor, summary, type Ticket} from '../ticket'

const BAR_ID = 'ticket-actions'
const NOTICE_MS = 1600

function button(label: string, onClick: () => void) {
  const node = document.createElement('button')

  node.type = 'button'
  node.textContent = label
  node.addEventListener('click', onClick)

  return node
}

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const area = document.createElement('textarea')

    area.value = text
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.append(area)
    area.select()

    const copied = document.execCommand('copy')

    area.remove()
    return copied
  }
}

export default function initial() {
  const site = siteFor(location.hostname)

  if (!site) return

  const bar = document.createElement('div')
  const key = document.createElement('span')
  const notice = document.createElement('span')

  bar.id = BAR_ID
  bar.setAttribute('role', 'toolbar')
  bar.setAttribute('aria-label', 'Ticket actions')
  key.className = 'key'
  notice.className = 'notice'
  notice.setAttribute('role', 'status')

  let ticket: Ticket | null = null
  let enabled = false
  let noticeTimer: number | undefined

  function say(text: string) {
    notice.textContent = text
    window.clearTimeout(noticeTimer)
    noticeTimer = window.setTimeout(() => {
      notice.textContent = ''
    }, NOTICE_MS)
  }

  async function copyWith(format: (ticket: Ticket) => string, done: string) {
    const current = site ? readTicket(site) : null

    if (!current) return

    say((await copy(format(current))) ? done : 'Copy failed')
  }

  bar.append(
    key,
    button('Copy link', () => void copyWith(markdownLink, 'Link copied')),
    button('Copy summary', () => void copyWith(summary, 'Summary copied')),
    button('Open in new tab', () => {
      if (ticket) window.open(ticket.url, '_blank', 'noopener')
    }),
    notice
  )

  function sync() {
    ticket = enabled && site ? readTicket(site) : null

    if (!ticket) {
      bar.remove()
      return
    }

    key.textContent = ticket.key
    key.title = ticket.title
    if (!bar.isConnected) document.body.append(bar)
  }

  function apply(settings: Settings) {
    enabled = site ? settings[site] : false
    sync()
  }

  let queued = false
  const observer = new MutationObserver((records) => {
    if (queued || records.every((r) => bar.contains(r.target))) return

    queued = true
    window.setTimeout(() => {
      queued = false
      sync()
    }, 400)
  })

  observer.observe(document.body, {childList: true, subtree: true})
  void readSettings().then(apply)

  const stopWatching = watchSettings(apply)

  return () => {
    stopWatching()
    observer.disconnect()
    window.clearTimeout(noticeTimer)
    bar.remove()
  }
}
