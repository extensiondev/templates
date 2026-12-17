export type Snippet = {
  id: string
  title: string
  body: string
  createdAt: number
}

const PREFIX = 'snippet:'

export const STARTER_SNIPPETS: Omit<Snippet, 'id' | 'createdAt'>[] = [
  {
    title: 'Thanks, will reply soon',
    body: 'Thanks for your message. I will get back to you by the end of the day.'
  },
  {
    title: 'Meeting times',
    body: 'Here are a few times that work for me:\n- Tuesday 10:00\n- Wednesday 14:00\n- Thursday 16:00'
  }
]

function isSnippet(value: unknown): value is Snippet {
  const snippet = value as Snippet

  return (
    typeof snippet?.id === 'string' &&
    typeof snippet.title === 'string' &&
    typeof snippet.body === 'string'
  )
}

export async function readSnippets(): Promise<Snippet[]> {
  const stored = await chrome.storage.sync.get(null)

  return Object.entries(stored)
    .filter(([key, value]) => key.startsWith(PREFIX) && isSnippet(value))
    .map(([, value]) => value as Snippet)
    .sort((a, b) => a.createdAt - b.createdAt)
}

export async function saveSnippet(snippet: Snippet) {
  await chrome.storage.sync.set({[PREFIX + snippet.id]: snippet})
}

export async function deleteSnippet(id: string) {
  await chrome.storage.sync.remove(PREFIX + id)
}

export function newSnippet(title: string, body: string): Snippet {
  return {id: crypto.randomUUID(), title, body, createdAt: Date.now()}
}

export function watchSnippets(onChange: (snippets: Snippet[]) => void) {
  const listener = (
    changes: Record<string, chrome.storage.StorageChange>,
    area: string
  ) => {
    if (area !== 'sync') return
    if (!Object.keys(changes).some((key) => key.startsWith(PREFIX))) return

    void readSnippets().then(onChange)
  }

  chrome.storage.onChanged.addListener(listener)

  return () => chrome.storage.onChanged.removeListener(listener)
}

export type OpenOptionsMessage = {type: 'quick-replies:open-options'}
