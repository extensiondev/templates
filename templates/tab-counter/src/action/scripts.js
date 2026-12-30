const countText = document.getElementById('count')
const labelText = document.getElementById('label')
const totalText = document.getElementById('total')

async function showCounts() {
  const here = await chrome.tabs.query({currentWindow: true})
  const all = await chrome.tabs.query({})

  countText.textContent = String(here.length)
  labelText.textContent = here.length === 1 ? 'tab in this window' : 'tabs in this window'
  totalText.textContent = `${all.length} in all windows`
}

void showCounts()
