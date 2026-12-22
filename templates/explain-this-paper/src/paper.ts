export const MAX_PAPER_CHARS = 16000

export type Paper = {
  title: string
  url: string
  authors: string
  abstract: string
  body: string
  onArxiv: boolean
}

export async function readActivePaper(): Promise<Paper> {
  const [tab] = await chrome.tabs.query({active: true, currentWindow: true})

  if (!tab?.id) throw new Error('No active tab to read.')

  const [result] = await chrome.scripting
    .executeScript({
      target: {tabId: tab.id},
      args: [MAX_PAPER_CHARS],
      func: (max: number) => {
        const text = (selector: string) =>
          (document.querySelector(selector) as HTMLElement | null)?.innerText
            .replace(/\s+/g, ' ')
            .trim() ?? ''
        const strip = (value: string, label: string) =>
          value.replace(new RegExp(`^${label}:?\\s*`, 'i'), '')
        const onArxiv = /(^|\.)arxiv\.org$/.test(location.hostname)
        const article = document.querySelector('article, main, .ltx_page_main')
        const root = (article ?? document.body) as HTMLElement

        return {
          title: strip(text('h1.title') || text('h1.ltx_title') || document.title, 'Title'),
          url: location.href,
          authors: strip(text('.authors') || text('.ltx_authors'), 'Authors'),
          abstract: strip(text('blockquote.abstract') || text('.ltx_abstract'), 'Abstract'),
          body: root.innerText.replace(/\n{3,}/g, '\n\n').slice(0, max),
          onArxiv
        }
      }
    })
    .catch(() => {
      throw new Error(
        'This tab cannot be read yet. Click the toolbar button on it, then try again.'
      )
    })

  if (!result?.result) throw new Error('This tab could not be read.')

  return result.result as Paper
}
