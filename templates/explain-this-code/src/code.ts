export const MAX_CODE_CHARS = 16000

export type Code = {
  title: string
  url: string
  path: string
  kind: 'selection' | 'file' | 'diff' | 'page'
  text: string
}

export async function readActiveCode(): Promise<Code> {
  const [tab] = await chrome.tabs.query({active: true, currentWindow: true})

  if (!tab?.id) throw new Error('No active tab to read.')

  const [result] = await chrome.scripting
    .executeScript({
      target: {tabId: tab.id},
      args: [MAX_CODE_CHARS],
      func: (max: number) => {
        const clip = (value: string) => value.replace(/\n{3,}/g, '\n\n').slice(0, max)
        const selection = String(window.getSelection() ?? '').trim()
        const parts = location.pathname.split('/').filter(Boolean)
        const blobAt = parts.indexOf('blob')
        const path = blobAt > 1 ? parts.slice(blobAt + 2).join('/') : ''
        const base = {title: document.title, url: location.href, path}

        if (selection) return {...base, kind: 'selection', text: clip(selection)}

        const file = document.querySelector<HTMLTextAreaElement>(
          'textarea#read-only-cursor-text-area'
        )

        if (file?.value) return {...base, kind: 'file', text: clip(file.value)}

        const diff = document.querySelector<HTMLElement>(
          '#files, [data-testid="progressive-diffs-list"], .js-diff-progressive-container'
        )

        if (diff?.innerText.trim()) return {...base, kind: 'diff', text: clip(diff.innerText)}

        const root = (document.querySelector('article, main') ?? document.body) as HTMLElement

        return {...base, kind: 'page', text: clip(root.innerText)}
      }
    })
    .catch(() => {
      throw new Error(
        'This tab cannot be read yet. Click the toolbar button on it, then try again.'
      )
    })

  if (!result?.result) throw new Error('This tab could not be read.')

  return result.result as Code
}
