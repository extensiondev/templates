import {
  isLicensed,
  isStale,
  readVerdict,
  requestCheck,
  watchVerdict,
  type Verdict
} from '../license'

function find<T extends HTMLElement>(selector: string, type: new () => T): T {
  const element = document.querySelector(selector)

  if (!(element instanceof type)) throw new Error(`Missing ${selector}`)

  return element
}

const badge = find('#badge', HTMLElement)
const detail = find('#detail', HTMLElement)
const feature = find('#feature', HTMLElement)
const generate = find('#generate', HTMLButtonElement)
const password = find('#password', HTMLOutputElement)
const manage = find('#manage', HTMLButtonElement)

const ALPHABET =
  'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*-_'

function describe(verdict: Verdict | null, licensed: boolean) {
  if (!verdict) return 'No license key yet.'
  if (licensed && verdict.expiresAt) {
    return `Valid until ${new Date(verdict.expiresAt).toLocaleDateString()}.`
  }
  if (licensed) return 'Thanks for your support.'
  if (verdict.valid && verdict.expiresAt) return 'This license has expired.'
  if (verdict.error) return `Could not check the key: ${verdict.error}`

  return 'This key is not valid.'
}

function show(verdict: Verdict | null) {
  const licensed = isLicensed(verdict)

  badge.dataset.state = licensed ? 'licensed' : 'unlicensed'
  badge.textContent = licensed ? 'Licensed' : 'Unlicensed'
  detail.textContent = describe(verdict, licensed)
  feature.classList.toggle('locked', !licensed)
  generate.disabled = !licensed
  generate.textContent = licensed ? 'Generate and copy' : 'Needs a license'
  manage.textContent = verdict ? 'Manage license' : 'Enter a license key'

  if (!licensed) password.value = ''
}

function makePassword(length = 20) {
  const values = crypto.getRandomValues(new Uint32Array(length))

  return Array.from(values, (n) => ALPHABET[n % ALPHABET.length]).join('')
}

generate.addEventListener('click', async () => {
  if (!isLicensed(await readVerdict())) return

  password.value = makePassword()
  await navigator.clipboard.writeText(password.value)
  generate.textContent = 'Copied'
})

manage.addEventListener('click', () => {
  void chrome.runtime.openOptionsPage()
})

async function init() {
  const verdict = await readVerdict()

  show(verdict)
  watchVerdict(show)

  if (verdict && isStale(verdict)) await requestCheck()
}

void init()
