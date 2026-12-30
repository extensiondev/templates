const {ATTRIBUTE, DEFAULTS, SWITCH_KEYS, readSettings, watchSettings} =
  globalThis.youtubeSettings

function buildCss() {
  const rules = []

  for (const key of SWITCH_KEYS) {
    for (const selector of globalThis.SELECTORS[key]) {
      rules.push(
        `html[${ATTRIBUTE}~="${key}"] ${selector} { display: none !important; }`
      )
    }
  }

  return rules.join('\n')
}

function mountStyle() {
  const style = document.createElement('style')

  style.id = 'quiet-youtube-style'
  style.textContent = buildCss()
  document.documentElement.append(style)
}

function apply(settings) {
  const active = SWITCH_KEYS.filter((key) => settings[key])

  document.documentElement.setAttribute(ATTRIBUTE, active.join(' '))
}

mountStyle()
apply(DEFAULTS)
void readSettings().then(apply)
watchSettings(apply)
