import {deleteWord, readWords, toCsv, type SavedWord} from '../words'

const list = document.querySelector<HTMLUListElement>('#words')!
const search = document.querySelector<HTMLInputElement>('#search')!
const count = document.querySelector<HTMLSpanElement>('#count')!
const empty = document.querySelector<HTMLParagraphElement>('#empty')!

let words: SavedWord[] = []

function matches(entry: SavedWord, query: string) {
  return `${entry.word} ${entry.sentence}`.toLowerCase().includes(query)
}

function render() {
  const query = search.value.trim().toLowerCase()
  const shown = words.filter((entry) => matches(entry, query))

  count.textContent = `${words.length} saved`
  empty.hidden = words.length > 0
  list.replaceChildren(
    ...shown.map((entry) => {
      const item = document.createElement('li')
      const word = document.createElement('a')
      const sentence = document.createElement('p')
      const remove = document.createElement('button')

      word.className = 'word'
      word.textContent = entry.word
      word.href = entry.url
      word.target = '_blank'
      word.title = entry.title
      sentence.textContent = entry.sentence
      remove.type = 'button'
      remove.className = 'delete'
      remove.textContent = 'Delete'
      remove.setAttribute('aria-label', `Delete ${entry.word}`)
      remove.addEventListener('click', () => void deleteWord(entry.id))

      item.append(word, remove, sentence)

      return item
    })
  )
}

search.addEventListener('input', render)

document.querySelector('#export')!.addEventListener('click', () => {
  const link = document.createElement('a')

  link.href = URL.createObjectURL(new Blob([toCsv(words)], {type: 'text/csv'}))
  link.download = 'saved-words.csv'
  link.click()
  URL.revokeObjectURL(link.href)
})

async function refresh() {
  words = await readWords()
  render()
}

chrome.storage.onChanged.addListener((_changes, area) => {
  if (area === 'local') void refresh()
})

void refresh()
