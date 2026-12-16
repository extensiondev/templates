import {cleanWord, isWord, saveWord} from '../words'
import {sentenceAround} from '../sentence'

const host = document.createElement('word-saver-button')
const shadow = host.attachShadow({mode: 'closed'})
const button = document.createElement('button')
const style = document.createElement('style')

style.textContent = `
  button {
    position: fixed;
    z-index: 2147483647;
    padding: 4px 10px;
    border: 0;
    border-radius: 999px;
    color: #ffffff;
    background: #d97706;
    font: 600 12px/1.4 -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    box-shadow: 0 2px 8px rgb(0 0 0 / 0.25);
    cursor: pointer;
  }
`
button.hidden = true
shadow.append(style, button)
document.documentElement.append(host)

let pending: {word: string; sentence: string} | null = null

function hide() {
  button.hidden = true
  pending = null
}

document.addEventListener('mouseup', (event) => {
  if (event.composedPath().includes(host)) return

  setTimeout(() => {
    const selection = window.getSelection()
    const text = selection?.toString() ?? ''

    if (!selection || selection.isCollapsed || !isWord(text)) return hide()

    const rect = selection.getRangeAt(0).getBoundingClientRect()
    const word = cleanWord(text)

    pending = {word, sentence: sentenceAround(selection, word)}
    button.textContent = `Save "${word}"`
    button.style.left = `${Math.max(8, rect.left)}px`
    button.style.top = `${rect.bottom + 6}px`
    button.hidden = false
  })
})

button.addEventListener('click', async () => {
  if (!pending) return

  await saveWord({...pending, title: document.title, url: location.href})
  button.textContent = 'Saved'
  setTimeout(hide, 900)
})

document.addEventListener('scroll', hide, {passive: true})

chrome.runtime.onMessage.addListener((message, _sender, reply) => {
  if (message?.type !== 'sentence') return

  const selection = window.getSelection()
  const word = cleanWord(selection?.toString() ?? '')

  reply(selection && word ? sentenceAround(selection, word) : word)
})
