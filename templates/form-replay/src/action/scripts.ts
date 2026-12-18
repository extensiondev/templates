import {FIELDS, SKIPPED_INPUT_TYPES} from '../selectors'
import {
  captureFields,
  replayFields,
  type Capture,
  type ReplayResult
} from '../page'
import {
  addRecording,
  deleteRecording,
  readRecordings,
  type Recording
} from '../recordings'

function find<T extends HTMLElement>(selector: string, type: new () => T): T {
  const element = document.querySelector(selector)

  if (!(element instanceof type)) throw new Error(`Missing ${selector}`)

  return element
}

const originLabel = find('#origin', HTMLElement)
const record = find('#record', HTMLButtonElement)
const status = find('#status', HTMLElement)
const list = find('#recordings', HTMLUListElement)
const empty = find('#empty', HTMLElement)

let tabId = 0
let origin = ''

function originOf(url: string | undefined) {
  try {
    const parsed = new URL(url ?? '')

    return /^https?:$/.test(parsed.protocol) ? parsed.origin : ''
  } catch {
    return ''
  }
}

function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}

async function capture(): Promise<Capture> {
  const [result] = await chrome.scripting.executeScript({
    target: {tabId},
    func: captureFields,
    args: [FIELDS, SKIPPED_INPUT_TYPES]
  })

  if (!result?.result) throw new Error('This page could not be read.')

  return result.result as Capture
}

async function replay(recording: Recording): Promise<ReplayResult> {
  const [result] = await chrome.scripting.executeScript({
    target: {tabId},
    func: replayFields,
    args: [origin, recording.fields]
  })

  if (!result?.result) throw new Error('This page could not be filled.')

  return result.result as ReplayResult
}

function row(recording: Recording) {
  const item = document.createElement('li')
  const text = document.createElement('span')
  const name = document.createElement('span')
  const detail = document.createElement('span')
  const play = document.createElement('button')
  const remove = document.createElement('button')

  text.className = 'text'
  name.className = 'title'
  name.textContent = recording.name
  detail.className = 'hint'
  detail.textContent = `${plural(recording.fields.length, 'field')}, ${
    recording.path
  }`
  play.type = 'button'
  play.textContent = 'Replay'
  remove.type = 'button'
  remove.className = 'secondary'
  remove.textContent = 'Delete'
  remove.setAttribute('aria-label', `Delete ${recording.name}`)

  play.addEventListener('click', async () => {
    try {
      const {filled, missing} = await replay(recording)

      const done = `Filled ${plural(filled, 'field')}.`

      status.textContent = missing
        ? `${done} ${plural(missing, 'field')} not found on this page.`
        : done
    } catch (error) {
      status.textContent = error instanceof Error ? error.message : String(error)
    }
  })

  remove.addEventListener('click', async () => {
    await deleteRecording(origin, recording.id)
    await show()
  })

  text.append(name, detail)
  item.append(text, play, remove)

  return item
}

async function show() {
  const recordings = await readRecordings(origin)

  list.replaceChildren(...recordings.map(row))
  empty.hidden = recordings.length > 0
}

record.addEventListener('click', async () => {
  try {
    const {title, path, fields} = await capture()

    if (!fields.length) {
      status.textContent = 'No form fields found on this page.'
      return
    }

    const when = new Date().toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short'
    })

    await addRecording(origin, {
      id: crypto.randomUUID(),
      name: `${title || path}, ${when}`,
      path,
      createdAt: Date.now(),
      fields
    })
    status.textContent = `Recorded ${plural(fields.length, 'field')}.`
    await show()
  } catch (error) {
    status.textContent = error instanceof Error ? error.message : String(error)
  }
})

async function init() {
  const [tab] = await chrome.tabs.query({active: true, currentWindow: true})

  tabId = tab?.id ?? 0
  origin = originOf(tab?.url)

  if (!origin) {
    originLabel.textContent = 'This page cannot be recorded.'
    empty.hidden = true
    return
  }

  originLabel.textContent = origin
  record.disabled = false
  await show()
}

void init()
