import {saveWord} from './words'

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'save-word',
    title: 'Save "%s" to Word Saver',
    contexts: ['selection']
  })
})

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== 'save-word' || !info.selectionText) return

  let sentence = info.selectionText

  if (tab?.id) {
    try {
      sentence = await chrome.tabs.sendMessage(tab.id, {type: 'sentence'})
    } catch {}
  }

  await saveWord({
    word: info.selectionText,
    sentence,
    title: tab?.title ?? '',
    url: tab?.url ?? ''
  })
})
