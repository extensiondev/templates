import {cleanName, readLinks, removeLink, saveLink, type GoLink} from '../links'

const search = document.querySelector<HTMLInputElement>('#search')!
const form = document.querySelector<HTMLFormElement>('#add')!
const nameInput = document.querySelector<HTMLInputElement>('#name')!
const urlInput = document.querySelector<HTMLInputElement>('#url')!
const status = document.querySelector<HTMLParagraphElement>('#status')!
const list = document.querySelector<HTMLUListElement>('#links')!
const importInput = document.querySelector<HTMLInputElement>('#import')!

let links: GoLink[] = []

function render() {
  const query = search.value.trim().toLowerCase()
  const shown = links.filter(
    (link) => !query || link.name.includes(query) || link.url.toLowerCase().includes(query)
  )

  list.replaceChildren(
    ...shown.map((link) => {
      const item = document.createElement('li')
      const name = document.createElement('a')
      const url = document.createElement('span')
      const remove = document.createElement('button')

      name.href = link.url
      name.textContent = `go/${link.name}`
      url.className = 'url'
      url.textContent = link.url
      remove.type = 'button'
      remove.className = 'remove'
      remove.title = `Delete go/${link.name}`
      remove.textContent = 'Delete'
      remove.addEventListener('click', async () => {
        await removeLink(link.name)
        status.textContent = `Deleted go/${link.name}.`
      })
      item.append(name, url, remove)

      return item
    })
  )

  if (!links.length && !status.textContent) status.textContent = 'No links yet. Add one above.'
}

async function load() {
  links = await readLinks()
  render()
}

form.addEventListener('submit', async (event) => {
  event.preventDefault()

  try {
    const link = await saveLink(nameInput.value, urlInput.value)

    status.textContent = `Saved go/${link.name}.`
    form.reset()
    nameInput.focus()
  } catch {
    status.textContent = 'That address is not a full URL.'
  }
})

search.addEventListener('input', render)
search.addEventListener('keydown', (event) => {
  const [first] = list.querySelectorAll('a')

  if (event.key === 'Enter' && first) location.href = first.href
})

document.querySelector('#export')!.addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(links, null, 2)], {type: 'application/json'})
  const anchor = document.createElement('a')

  anchor.href = URL.createObjectURL(blob)
  anchor.download = 'go-links.json'
  anchor.click()
  URL.revokeObjectURL(anchor.href)
})

importInput.addEventListener('change', async () => {
  const file = importInput.files?.[0]

  if (!file) return

  try {
    const entries = JSON.parse(await file.text()) as GoLink[]
    let added = 0

    for (const entry of entries) {
      if (entry?.name && entry?.url) {
        await saveLink(entry.name, entry.url)
        added += 1
      }
    }

    status.textContent = `Imported ${added} links.`
  } catch {
    status.textContent = 'That file is not a go links export.'
  }

  importInput.value = ''
})

chrome.storage.onChanged.addListener((_changes, area) => {
  if (area === 'sync') void load()
})

async function offerToAdd() {
  const {asked} = await chrome.storage.local.get('asked')

  if (typeof asked !== 'string' || !asked) return

  await chrome.storage.local.remove('asked')
  nameInput.value = cleanName(asked.split('/')[0])
  status.textContent = `There is no go/${nameInput.value} yet. Add its address.`
  urlInput.focus()
}

void load().then(offerToAdd)
