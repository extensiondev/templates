import {clipTab, copyInPage} from './clip'
import {withSource} from './markdown'

const MENUS = {
  'copy-selection': {title: 'Copy selection as Markdown', contexts: ['selection']},
  'copy-page': {title: 'Copy page as Markdown', contexts: ['page']}
} as const

chrome.runtime.onInstalled.addListener(() => {
  for (const [id, {title, contexts}] of Object.entries(MENUS)) {
    chrome.contextMenus.create({id, title, contexts: [...contexts]})
  }
})

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!tab?.id) return

  const scope = info.menuItemId === 'copy-selection' ? 'selection' : 'article'
  const clip = await clipTab(tab.id, scope)

  await copyInPage(tab.id, scope === 'article' ? withSource(clip) : clip.markdown)
})
