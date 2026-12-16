import {ARTICLE, SKIP} from './selectors'
import {clipPage, type Clip, type Scope} from './markdown'

export async function clipTab(tabId: number, scope: Scope): Promise<Clip> {
  const [result] = await chrome.scripting.executeScript({
    target: {tabId},
    func: clipPage,
    args: [scope, ARTICLE, SKIP]
  })

  if (!result?.result) throw new Error('This page could not be read.')

  return result.result as Clip
}

export function copyInPage(tabId: number, text: string) {
  return chrome.scripting.executeScript({
    target: {tabId},
    args: [text],
    func: (value: string) => {
      const area = document.createElement('textarea')

      area.value = value
      area.style.position = 'fixed'
      area.style.opacity = '0'
      document.body.append(area)
      area.select()
      document.execCommand('copy')
      area.remove()
    }
  })
}
