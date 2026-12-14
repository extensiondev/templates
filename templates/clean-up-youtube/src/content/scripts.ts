import {SELECTORS} from '../selectors'
import {
  ATTRIBUTE,
  DEFAULTS,
  SWITCH_KEYS,
  readSettings,
  watchSettings,
  type Settings
} from '../settings'

const STYLE_ID = 'clean-up-youtube-style'

function buildCss() {
  const rules: string[] = []

  for (const key of SWITCH_KEYS) {
    for (const selector of SELECTORS[key]) {
      rules.push(
        `html[${ATTRIBUTE}~="${key}"] ${selector} { display: none !important; }`
      )
    }
  }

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

function apply(settings: Settings) {
  const active = SWITCH_KEYS.filter((key) => settings[key])

  document.documentElement.setAttribute(ATTRIBUTE, active.join(' '))
}

async function init() {
  apply(await readSettings())
}

export default function initial() {
  const style = mountStyle()

  apply(DEFAULTS)
  void init()

  const stopWatching = watchSettings(apply)

  return () => {
    stopWatching()
    style.remove()
    document.documentElement.removeAttribute(ATTRIBUTE)
  }
}
