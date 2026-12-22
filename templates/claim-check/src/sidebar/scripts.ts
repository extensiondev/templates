import {ask} from '../anthropic'
import {CLAIMS_PROMPT, markClaims, parseClaims, type Claim, type Status} from '../claims'
import {readActivePage, showOnPage} from '../page'
import {readSettings} from '../settings'

const SYSTEM =
  'You find the factual claims a web page makes. Use only the page text you are given. You never judge whether a claim is true.'

const LABEL: Record<Status, string> = {
  sourced: 'Source cited',
  unsourced: 'No source on the page',
  flagged: 'Marked "citation needed"'
}

const check = document.querySelector<HTMLButtonElement>('#check')!
const onlyUnsourced = document.querySelector<HTMLInputElement>('#only-unsourced')!
const status = document.querySelector<HTMLParagraphElement>('#status')!
const setup = document.querySelector<HTMLParagraphElement>('#setup')!
const section = document.querySelector<HTMLElement>('#answer-section')!
const summary = document.querySelector<HTMLHeadingElement>('#summary')!
const list = document.querySelector<HTMLOListElement>('#claims')!

type Result = {source: string; claims: Claim[]}

let result: Result | null = null

function render() {
  const claims = (result?.claims ?? []).filter(
    (claim) => !onlyUnsourced.checked || claim.status !== 'sourced'
  )
  const missing = (result?.claims ?? []).filter((claim) => claim.status !== 'sourced').length

  summary.textContent = result
    ? `${result.claims.length} claims, ${missing} without a source`
    : 'Claims'
  list.replaceChildren(
    ...claims.map((claim) => {
      const item = document.createElement('li')
      const badge = document.createElement('span')
      const text = document.createElement('p')
      const quote = document.createElement('button')

      item.dataset.status = claim.status
      badge.className = 'badge'
      badge.textContent = LABEL[claim.status]
      text.className = 'claim'
      text.textContent = claim.claim
      quote.className = 'quote'
      quote.type = 'button'
      quote.title = 'Show it on the page'
      quote.textContent = `"${claim.quote}"`
      quote.addEventListener('click', () => void showOnPage(claim.quote).catch(() => {}))
      item.append(badge, text, quote)

      return item
    })
  )
  section.hidden = !result
}

async function load() {
  const stored = await chrome.storage.local.get('result')

  result = stored.result ?? null
  render()
}

async function run() {
  const settings = await readSettings()

  if (!settings.apiKey) {
    setup.hidden = false
    return
  }

  check.disabled = true
  status.textContent = 'Reading the page...'

  try {
    const page = await readActivePage()

    status.textContent = 'Finding claims...'

    const answer = await ask(
      settings.apiKey,
      settings.model,
      SYSTEM,
      `Page: ${page.title}\nURL: ${page.url}\n\n${page.text}\n\n${CLAIMS_PROMPT}`
    )
    const claims = markClaims(page.text, parseClaims(answer))

    result = {source: page.title || page.url, claims}
    render()
    await chrome.storage.local.set({result})
    status.textContent = claims.length ? '' : 'No claims matched the page text. Try again.'
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : String(error)
  } finally {
    check.disabled = false
  }
}

check.addEventListener('click', () => void run())
onlyUnsourced.addEventListener('change', render)

document.querySelector('#clear')!.addEventListener('click', async () => {
  result = null
  render()
  await chrome.storage.local.remove('result')
})

function openOptions() {
  void chrome.runtime.openOptionsPage()
}

document.querySelector('#settings')!.addEventListener('click', openOptions)
document.querySelector('#open-options')!.addEventListener('click', openOptions)

async function refreshSetup() {
  const settings = await readSettings()

  setup.hidden = Boolean(settings.apiKey)
}

chrome.storage.onChanged.addListener((changes) => {
  if ('settings' in changes) void refreshSetup()
})
void refreshSetup()
void load()
