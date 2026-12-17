import {
  STARTER_SNIPPETS,
  newSnippet,
  readSnippets,
  saveSnippet,
  type OpenOptionsMessage
} from './snippets'

chrome.runtime.onInstalled.addListener(async ({reason}) => {
  if (reason !== 'install') return
  if ((await readSnippets()).length) return

  for (const [index, {title, body}] of STARTER_SNIPPETS.entries()) {
    await saveSnippet({...newSnippet(title, body), createdAt: Date.now() + index})
  }
})

chrome.runtime.onMessage.addListener((message: OpenOptionsMessage) => {
  if (message?.type === 'quick-replies:open-options') {
    void chrome.runtime.openOptionsPage()
  }
})
