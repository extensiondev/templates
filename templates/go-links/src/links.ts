export type GoLink = {name: string; url: string; addedAt: number}

const PREFIX = 'link:'

export function cleanName(name: string) {
  return name.trim().toLowerCase().replace(/^go\//, '').replace(/[^a-z0-9._-]+/g, '-')
}

export async function readLinks(): Promise<GoLink[]> {
  const all = await chrome.storage.sync.get(null)

  return Object.entries(all)
    .filter(([key]) => key.startsWith(PREFIX))
    .map(([, value]) => value as GoLink)
    .sort((a, b) => a.name.localeCompare(b.name))
}

export async function saveLink(name: string, url: string) {
  const link: GoLink = {name: cleanName(name), url: url.trim(), addedAt: Date.now()}

  new URL(link.url)
  await chrome.storage.sync.set({[`${PREFIX}${link.name}`]: link})

  return link
}

export async function removeLink(name: string) {
  await chrome.storage.sync.remove(`${PREFIX}${name}`)
}

export function resolve(links: GoLink[], typed: string) {
  const [name, ...rest] = typed.trim().split('/')
  const link = links.find((entry) => entry.name === cleanName(name))

  if (!link) return null

  return rest.length ? `${link.url.replace(/\/+$/, '')}/${rest.join('/')}` : link.url
}
