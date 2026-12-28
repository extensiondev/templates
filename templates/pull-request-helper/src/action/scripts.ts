import {listReviewed, type ReviewedPull} from '../reviewed'

function find<T extends HTMLElement>(selector: string, type: new () => T): T {
  const element = document.querySelector(selector)

  if (!(element instanceof type)) throw new Error(`Missing ${selector}`)

  return element
}

const list = find('#pulls', HTMLUListElement)
const empty = find('#empty', HTMLParagraphElement)
const summary = find('#summary', HTMLElement)

function row({pull, files}: ReviewedPull): HTMLLIElement {
  const item = document.createElement('li')
  const link = document.createElement('a')
  const count = document.createElement('span')

  link.href = `https://github.com/${pull.owner}/${pull.repo}/pull/${pull.number}/files`
  link.target = '_blank'
  link.rel = 'noreferrer'
  link.textContent = `${pull.owner}/${pull.repo} #${pull.number}`
  count.className = 'count'
  count.textContent = `${files} ${files === 1 ? 'file' : 'files'}`
  item.append(link, count)

  return item
}

function show(pulls: ReviewedPull[]) {
  list.replaceChildren(...pulls.map(row))
  empty.hidden = pulls.length > 0
  summary.textContent =
    pulls.length === 0
      ? 'Nothing reviewed yet.'
      : `${pulls.length} ${pulls.length === 1 ? 'pull request' : 'pull requests'} in progress.`
}

async function init() {
  show(await listReviewed())
  chrome.storage.onChanged.addListener(async (_changes, area) => {
    if (area === 'local') show(await listReviewed())
  })
}

void init()
