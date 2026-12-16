import {cleanSite, readSettings, writeSettings} from '../settings'

const form = document.getElementById('form') as HTMLFormElement
const sites = document.getElementById('sites') as HTMLTextAreaElement
const seconds = document.getElementById('seconds') as HTMLInputElement
const saved = document.getElementById('saved') as HTMLSpanElement

form.addEventListener('submit', async (event) => {
  event.preventDefault()

  const list = [...new Set(sites.value.split('\n').map(cleanSite))].filter(
    Boolean
  )
  const countdown = Math.min(120, Math.max(0, Math.round(Number(seconds.value) || 0)))

  await writeSettings({sites: list, seconds: countdown})
  sites.value = list.join('\n')
  seconds.value = String(countdown)
  saved.textContent = `Saved ${list.length} ${list.length === 1 ? 'site' : 'sites'}.`
})

void readSettings().then((settings) => {
  sites.value = settings.sites.join('\n')
  seconds.value = String(settings.seconds)
})
