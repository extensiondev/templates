const BLOCK = 'p, li, td, th, dd, dt, blockquote, h1, h2, h3, h4, h5, h6, figcaption, div'

export function sentenceAround(selection: Selection, word: string) {
  const anchor = selection.anchorNode
  const element = anchor instanceof Element ? anchor : anchor?.parentElement
  const block = element?.closest(BLOCK) ?? element
  const text = (block?.textContent ?? '').replace(/\s+/g, ' ').trim()
  const sentences = text.match(/[^.!?]+[.!?]*/g) ?? [text]
  const found = sentences.find((sentence) =>
    sentence.toLowerCase().includes(word.toLowerCase())
  )

  return (found ?? word).trim().slice(0, 400)
}
