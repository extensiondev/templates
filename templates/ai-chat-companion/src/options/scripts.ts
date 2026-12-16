import {PROVIDERS, PROVIDER_IDS, type ProviderId} from '../providers'
import {clearKey, readSettings, writeSettings} from '../settings'

const form = document.querySelector<HTMLFormElement>('#settings')!
const provider = document.querySelector<HTMLSelectElement>('#provider')!
const apiKey = document.querySelector<HTMLInputElement>('#api-key')!
const model = document.querySelector<HTMLInputElement>('#model')!
const status = document.querySelector<HTMLSpanElement>('#status')!

for (const id of PROVIDER_IDS) {
  provider.append(new Option(PROVIDERS[id].label, id))
}

function showPlaceholders() {
  const picked = PROVIDERS[provider.value as ProviderId]

  apiKey.placeholder = picked.keyPlaceholder
  model.placeholder = picked.defaultModel
}

provider.addEventListener('change', showPlaceholders)

form.addEventListener('submit', async (event) => {
  event.preventDefault()
  await writeSettings({
    provider: provider.value as ProviderId,
    apiKey: apiKey.value.trim(),
    model: model.value.trim()
  })
  status.textContent = 'Saved.'
})

document.querySelector('#remove')!.addEventListener('click', async () => {
  await clearKey()
  apiKey.value = ''
  status.textContent = 'Key removed.'
})

async function init() {
  const settings = await readSettings()

  provider.value = settings.provider
  apiKey.value = settings.apiKey
  model.value = settings.model
  showPlaceholders()
}

void init()
