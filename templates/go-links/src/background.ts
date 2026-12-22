import {readLinks, resolve} from './links'

const MAX_SUGGESTIONS = 6

function escapeXml(text: string) {
  return text.replace(/[<>&'"]/g, (char) => `&#${char.charCodeAt(0)};`)
}

chrome.omnibox.setDefaultSuggestion({description: 'Open a go link: type its name'})

chrome.omnibox.onInputChanged.addListener(async (text, suggest) => {
  const typed = text.trim().toLowerCase()
  const links = await readLinks()

  suggest(
    links
      .filter((link) => link.name.includes(typed.split('/')[0]))
      .slice(0, MAX_SUGGESTIONS)
      .map((link) => ({
        content: link.name,
        description: `go/${escapeXml(link.name)} - ${escapeXml(link.url)}`
      }))
  )
})

chrome.omnibox.onInputEntered.addListener(async (text, disposition) => {
  const target = resolve(await readLinks(), text)

  if (!target) {
    await chrome.storage.local.set({asked: text.trim()})
    await chrome.tabs.create({})
    return
  }

  if (disposition === 'currentTab') await chrome.tabs.update({url: target})
  else await chrome.tabs.create({url: target, active: disposition === 'newForegroundTab'})
})

chrome.action.onClicked.addListener(() => {
  void chrome.tabs.create({})
})
