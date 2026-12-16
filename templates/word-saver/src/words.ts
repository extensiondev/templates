export type SavedWord = {
  id: string
  word: string
  sentence: string
  title: string
  url: string
  savedAt: number
}

export const MAX_WORD_LENGTH = 40

export function cleanWord(text: string) {
  return text.trim().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')
}

export function isWord(text: string) {
  const word = cleanWord(text)

  return word.length > 0 && word.length <= MAX_WORD_LENGTH && !/\s/.test(word)
}

export async function readWords(): Promise<SavedWord[]> {
  const {words} = await chrome.storage.local.get('words')

  return Array.isArray(words) ? words : []
}

export async function saveWord(entry: Omit<SavedWord, 'id' | 'savedAt'>) {
  const words = await readWords()
  const saved: SavedWord = {
    ...entry,
    word: cleanWord(entry.word),
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    savedAt: Date.now()
  }

  await chrome.storage.local.set({words: [saved, ...words]})

  return saved
}

export async function deleteWord(id: string) {
  const words = await readWords()

  await chrome.storage.local.set({words: words.filter((w) => w.id !== id)})
}

export function toCsv(words: SavedWord[]) {
  const cell = (value: string) => `"${value.replace(/"/g, '""')}"`
  const rows = words.map((w) =>
    [w.word, w.sentence, w.title, w.url, new Date(w.savedAt).toISOString()]
      .map(cell)
      .join(',')
  )

  return ['word,sentence,title,url,saved_at', ...rows].join('\n')
}
