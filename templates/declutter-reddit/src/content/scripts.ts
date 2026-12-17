import {SELECTORS, SUBREDDIT_PATH, WIDEN} from '../selectors'
import {
  CLASS_PREFIX,
  DEFAULTS,
  SWITCH_KEYS,
  readSettings,
  watchSettings,
  type Settings
} from '../settings'

const STYLE_ID = 'declutter-reddit-style'
const PATH_CHECK_MS = 500

function scoped(scope: string, selectors: string[], declarations: string) {
  return selectors.map(
    (selector) => `html.${scope} ${selector} { ${declarations} }`
  )
}

function buildCss() {
  const rules: string[] = []

  for (const key of SWITCH_KEYS) {
    rules.push(
      ...scoped(`${CLASS_PREFIX}${key}`, SELECTORS[key], 'display: none !important;')
    )
  }

  rules.push(
    ...scoped(
      `${CLASS_PREFIX}sidebar`,
      WIDEN.container,
      'grid-template-columns: minmax(0, 1fr) !important; max-width: 100% !important;'
    ),
    ...scoped(
      `${CLASS_PREFIX}sidebar`,
      WIDEN.column,
      'max-width: 100% !important; width: 100% !important;'
    )
  )

  return rules.join('\n')
}

function mountStyle() {
  const existing = document.getElementById(STYLE_ID)

  if (existing) return existing

  const style = document.createElement('style')

  style.id = STYLE_ID
  style.textContent = buildCss()
  document.documentElement.append(style)

  return style
}

function currentSubreddit() {
  return SUBREDDIT_PATH.exec(location.pathname)?.[1]?.toLowerCase() ?? ''
}

let settings: Settings = DEFAULTS

function apply() {
  const root = document.documentElement
  const subreddit = currentSubreddit()
  const off = subreddit !== '' && settings.offIn.includes(subreddit)

  for (const key of SWITCH_KEYS) {
    root.classList.toggle(`${CLASS_PREFIX}${key}`, !off && settings[key])
  }
}

function update(next: Settings) {
  settings = next
  apply()
}

export default function initial() {
  const style = mountStyle()
  let lastPath = location.pathname

  const onPathChange = () => {
    if (location.pathname === lastPath) return

    lastPath = location.pathname
    apply()
  }

  apply()
  void readSettings().then(update)

  const stopWatching = watchSettings(update)
  const timer = window.setInterval(onPathChange, PATH_CHECK_MS)

  window.addEventListener('popstate', onPathChange)

  return () => {
    stopWatching()
    window.clearInterval(timer)
    window.removeEventListener('popstate', onPathChange)
    style.remove()

    for (const key of SWITCH_KEYS) {
      document.documentElement.classList.remove(`${CLASS_PREFIX}${key}`)
    }
  }
}
