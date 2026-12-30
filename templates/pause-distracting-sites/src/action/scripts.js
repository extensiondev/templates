const {readSettings, watchSettings, writeSettings} = globalThis.focusSettings

const focusSwitch = document.getElementById('focus')
const summary = document.getElementById('summary')
const edit = document.getElementById('edit')

function show(settings) {
  const count = settings.sites.length

  focusSwitch.checked = settings.focus
  focusSwitch.disabled = false
  summary.textContent = `${count} ${count === 1 ? 'site' : 'sites'}, ${settings.seconds}s countdown`
}

focusSwitch.addEventListener('change', () => {
  void writeSettings({focus: focusSwitch.checked})
})
edit.addEventListener('click', () => {
  void chrome.runtime.openOptionsPage()
  window.close()
})

void readSettings().then(show)
watchSettings(show)
