export const MAX_PAGE_CHARS = 12000

export type PageText = {title: string; url: string; text: string}

export async function readActivePage(): Promise<PageText> {
  const [tab] = await chrome.tabs.query({active: true, currentWindow: true})

  if (!tab?.id) throw new Error('No active tab to read.')

  const [result] = await chrome.scripting
    .executeScript({
      target: {tabId: tab.id},
      args: [MAX_PAGE_CHARS],
      func: (max: number) => {
        const root = document.querySelector('article, main') ?? document.body

        return {
          title: document.title,
          url: location.href,
          text: (root as HTMLElement).innerText.replace(/\n{3,}/g, '\n\n').slice(0, max)
        }
      }
    })
    .catch(() => {
      throw new Error(
        'This tab cannot be read yet. Click the toolbar button on it, then send again.'
      )
    })

  if (!result?.result) throw new Error('This tab could not be read.')

  return result.result as PageText
}
