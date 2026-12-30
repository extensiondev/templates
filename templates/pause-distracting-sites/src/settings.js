globalThis.focusSettings = (() => {
  const DEFAULTS = {
    focus: true,
    sites: ['news.ycombinator.com', 'reddit.com', 'x.com', 'youtube.com'],
    seconds: 10
  }

  async function readSettings() {
    const stored = await chrome.storage.local.get(DEFAULTS)

    return {
      focus: typeof stored.focus === 'boolean' ? stored.focus : DEFAULTS.focus,
      sites: Array.isArray(stored.sites) ? stored.sites : DEFAULTS.sites,
      seconds:
        typeof stored.seconds === 'number' ? stored.seconds : DEFAULTS.seconds
    }
  }

  async function writeSettings(settings) {
    await chrome.storage.local.set(settings)
  }

  function watchSettings(onChange) {
    chrome.storage.onChanged.addListener((_changes, area) => {
      if (area === 'local') void readSettings().then(onChange)
    })
  }

  function cleanSite(line) {
    const value = line.trim().toLowerCase()

    if (!value) return ''

    try {
      const url = new URL(value.includes('://') ? value : `https://${value}`)

      return url.hostname.replace(/^www\./, '')
    } catch {
      return ''
    }
  }

  function matchSite(hostname, sites) {
    const host = hostname.toLowerCase().replace(/^www\./, '')

    return sites.find((site) => host === site || host.endsWith(`.${site}`))
  }

  return {
    DEFAULTS,
    PASS_MINUTES: 10,
    readSettings,
    writeSettings,
    watchSettings,
    cleanSite,
    matchSite
  }
})()
