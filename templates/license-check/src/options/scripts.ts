import {DEMO_KEYS, DEMO_MODE, LICENSE_ENDPOINT} from '../license-config'
import {
  isLicensed,
  readVerdict,
  requestCheck,
  writeVerdict,
  type Verdict
} from '../license'

function find<T extends HTMLElement>(selector: string, type: new () => T): T {
  const element = document.querySelector(selector)

  if (!(element instanceof type)) throw new Error(`Missing ${selector}`)

  return element
}

const form = find('#license', HTMLFormElement)
const input = find('#key', HTMLInputElement)
const remove = find('#remove', HTMLButtonElement)
const status = find('#status', HTMLElement)
const endpoint = find('#endpoint', HTMLElement)
const demo = find('#demo', HTMLElement)
const demoKeys = find('#demo-keys', HTMLElement)

function show(verdict: Verdict | null) {
  if (!verdict) {
    status.textContent = 'No license key saved.'
    status.dataset.state = ''
    return
  }

  const licensed = isLicensed(verdict)

  status.dataset.state = licensed ? 'licensed' : 'unlicensed'

  if (licensed) {
    status.textContent = verdict.expiresAt
      ? `Licensed until ${new Date(verdict.expiresAt).toLocaleString()}.`
      : 'Licensed.'
  } else if (verdict.error) {
    status.textContent = `Unlicensed. Could not check the key: ${verdict.error}`
  } else if (verdict.valid) {
    status.textContent = 'Unlicensed. This license has expired.'
  } else {
    status.textContent = 'Unlicensed. The server says this key is not valid.'
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault()
  status.textContent = 'Checking.'
  show(await requestCheck(input.value))
})

remove.addEventListener('click', async () => {
  input.value = ''
  await writeVerdict(null)
  show(null)
})

async function init() {
  demo.hidden = !DEMO_MODE
  demoKeys.textContent = Object.keys(DEMO_KEYS)[0] ?? ''
  endpoint.textContent = DEMO_MODE
    ? 'License server: none, demo mode is on.'
    : `License server: ${LICENSE_ENDPOINT}`

  const verdict = await readVerdict()

  input.value = verdict?.key ?? ''
  show(verdict)
}

void init()
