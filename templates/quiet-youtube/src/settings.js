globalThis.youtubeSettings = (() => {
  const SWITCHES = {
    shorts: {
      label: 'Hide Shorts',
      hint: 'Shelves, search results and the Shorts menu entry.',
      on: true
    },
    sidebar: {
      label: 'Hide the sidebar',
      hint: 'The suggested videos beside the one you are watching.',
      on: true
    },
    comments: {
      label: 'Hide comments',
      hint: 'The comments under videos and on Shorts.',
      on: true
    }
  }

  const SWITCH_KEYS = Object.keys(SWITCHES)

  const DEFAULTS = Object.fromEntries(
    SWITCH_KEYS.map((key) => [key, SWITCHES[key].on])
  )

  async function readSettings() {
    const stored = await chrome.storage.local.get(DEFAULTS)
    const settings = {...DEFAULTS}

    for (const key of SWITCH_KEYS) {
      if (typeof stored[key] === 'boolean') settings[key] = stored[key]
    }

    return settings
  }

  async function writeSetting(key, value) {
    await chrome.storage.local.set({[key]: value})
  }

  function watchSettings(onChange) {
    chrome.storage.onChanged.addListener((_changes, area) => {
      if (area === 'local') void readSettings().then(onChange)
    })
  }

  return {
    ATTRIBUTE: 'data-quiet-youtube',
    SWITCHES,
    SWITCH_KEYS,
    DEFAULTS,
    readSettings,
    writeSetting,
    watchSettings
  }
})()
