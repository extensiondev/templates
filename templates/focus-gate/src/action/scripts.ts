import {readSettings, watchSettings, writeSettings, type Settings} from '../settings'

const focus = document.getElementById('focus') as HTMLInputElement
const summary = document.getElementById('summary') as HTMLParagraphElement
const edit = document.getElementById('edit') as HTMLButtonElement

function show(settings: Settings) {
  const count = settings.sites.length

  focus.checked = settings.focus
  focus.disabled = false
  summary.textContent = `${count} ${count === 1 ? 'site' : 'sites'}, ${settings.seconds}s countdown`
}

focus.addEventListener('change', () => {
  void writeSettings({focus: focus.checked})
})
edit.addEventListener('click', () => {
  void chrome.runtime.openOptionsPage()
  window.close()
})

void readSettings().then(show)
watchSettings(show)
