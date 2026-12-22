export const MAX_PAGE_CHARS = 14000

export type PageText = {title: string; url: string; text: string}

export async function activeTabId(): Promise<number> {
  const [tab] = await chrome.tabs.query({active: true, currentWindow: true})

  if (!tab?.id) throw new Error('No active tab to read.')

  return tab.id
}

export async function readActivePage(): Promise<PageText> {
  const tabId = await activeTabId()
  const [result] = await chrome.scripting
    .executeScript({
      target: {tabId},
      args: [MAX_PAGE_CHARS],
      func: (max: number) => {
        const root =
          document.querySelector('#mw-content-text') ??
          document.querySelector('article, main') ??
          document.body
        const blocks = root.querySelectorAll('p, li, dd, blockquote')
        const lines: string[] = []

        for (const block of Array.from(blocks)) {
          if (block.closest('.reflist, .references, .navbox, .infobox, nav, footer')) continue

          const copy = block.cloneNode(true) as HTMLElement

          for (const sup of Array.from(copy.querySelectorAll('sup'))) {
            const label = sup.textContent?.toLowerCase() ?? ''

            if (label.includes('citation needed')) sup.replaceWith(' [citation needed]')
            else if (sup.classList.contains('reference') || sup.querySelector('a[href^="#cite"]'))
              sup.replaceWith(' [source]')
          }

          const line = copy.textContent?.replace(/\s+/g, ' ').trim()

          if (line && line.length > 40) lines.push(line)
        }

        return {title: document.title, url: location.href, text: lines.join('\n').slice(0, max)}
      }
    })
    .catch(() => {
      throw new Error(
        'This tab cannot be read yet. Click the toolbar button on it, then try again.'
      )
    })

  if (!result?.result) throw new Error('This tab could not be read.')

  return result.result as PageText
}

export async function showOnPage(quote: string) {
  const tabId = await activeTabId()

  await chrome.scripting.executeScript({
    target: {tabId},
    args: [quote],
    func: (text: string) => {
      window.getSelection()?.removeAllRanges()
      ;(window as unknown as {find: (value: string) => boolean}).find(text)
      window.getSelection()?.anchorNode?.parentElement?.scrollIntoView({
        block: 'center',
        behavior: 'smooth'
      })
    }
  })
}
