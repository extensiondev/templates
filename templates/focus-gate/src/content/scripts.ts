import {PASS_MINUTES, matchSite, readSettings} from '../settings'

const PASS_KEY = 'focus-gate-pass'

function hasPass(site: string) {
  const until = Number(sessionStorage.getItem(`${PASS_KEY}:${site}`))

  return Number.isFinite(until) && until > Date.now()
}

function grantPass(site: string) {
  const until = Date.now() + PASS_MINUTES * 60 * 1000

  sessionStorage.setItem(`${PASS_KEY}:${site}`, String(until))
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

function showGate(site: string, seconds: number) {
  const gate = el('div')
  const card = el('div', 'card')
  const heading = el('h1', '', 'Do you really want to go here?')
  const detail = el('p', 'detail', `${site} is on your focus list.`)
  const timer = el('p', 'timer')
  const actions = el('div', 'actions')
  const back = el('button', 'back', 'Take me back')
  const go = el('button', 'go')

  gate.id = 'focus-gate'
  gate.setAttribute('role', 'dialog')
  gate.setAttribute('aria-modal', 'true')
  gate.setAttribute('aria-labelledby', 'focus-gate-title')
  heading.id = 'focus-gate-title'
  back.type = 'button'
  go.type = 'button'
  go.disabled = true
  actions.append(back, go)
  card.append(heading, detail, timer, actions)
  gate.append(card)
  document.documentElement.append(gate)
  document.documentElement.classList.add('focus-gate-locked')

  let left = Math.max(0, Math.round(seconds))

  const tick = () => {
    timer.textContent = left > 0 ? String(left) : ''
    go.textContent = left > 0 ? `Continue in ${left}s` : 'Continue'
    go.disabled = left > 0

    if (left > 0) {
      left -= 1
      window.setTimeout(tick, 1000)
    }
  }

  tick()

  back.addEventListener('click', () => {
    if (history.length > 1) history.back()
    else location.replace('about:blank')
  })
  go.addEventListener('click', () => {
    grantPass(site)
    gate.remove()
    document.documentElement.classList.remove('focus-gate-locked')
  })

  return gate
}

async function init() {
  const settings = await readSettings()

  if (!settings.focus) return null

  const site = matchSite(location.hostname, settings.sites)

  if (!site || hasPass(site)) return null

  return showGate(site, settings.seconds)
}

export default function initial() {
  if (window.top !== window) return

  const gate = init()

  return () => {
    void gate.then((node) => {
      node?.remove()
      document.documentElement.classList.remove('focus-gate-locked')
    })
  }
}
