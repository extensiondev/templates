import {DEFAULT_MODEL, clearKey, readSettings, writeSettings} from '../settings'

const form = document.querySelector<HTMLFormElement>('#settings')!
const apiKey = document.querySelector<HTMLInputElement>('#api-key')!
const model = document.querySelector<HTMLInputElement>('#model')!
const status = document.querySelector<HTMLSpanElement>('#status')!

model.placeholder = DEFAULT_MODEL

form.addEventListener('submit', async (event) => {
  event.preventDefault()
  await writeSettings({
    apiKey: apiKey.value.trim(),
    model: model.value.trim() || DEFAULT_MODEL
  })
  model.value = model.value.trim() || DEFAULT_MODEL
  status.textContent = 'Saved.'
})

document.querySelector('#remove')!.addEventListener('click', async () => {
  await clearKey()
  apiKey.value = ''
  status.textContent = 'Key removed.'
})

async function init() {
  const settings = await readSettings()

  apiKey.value = settings.apiKey
  model.value = settings.model
}

void init()
