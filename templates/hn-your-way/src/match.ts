import type {Lists} from './settings'

export type Story = {title: string; hosts: string[]}

export type Verdict = 'muted' | 'watched' | 'plain'

function escape(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function keywordPattern(keywords: string[]) {
  const parts = keywords.filter(Boolean).map(escape)

  if (parts.length === 0) return null

  return new RegExp(
    `(?<![\\p{L}\\p{N}])(?:${parts.join('|')})(?![\\p{L}\\p{N}])`,
    'iu'
  )
}

function hostMatches(host: string, domain: string) {
  return (
    host === domain ||
    host.endsWith(`.${domain}`) ||
    host.startsWith(`${domain}/`)
  )
}

export function createMatcher(lists: Lists) {
  const muted = keywordPattern(lists.mutedKeywords)
  const watched = keywordPattern(lists.watchedKeywords)
  const domains = lists.mutedDomains.filter(Boolean)

  return (story: Story): Verdict => {
    if (muted?.test(story.title)) return 'muted'
    if (story.hosts.some((host) => domains.some((d) => hostMatches(host, d)))) {
      return 'muted'
    }
    if (watched?.test(story.title)) return 'watched'

    return 'plain'
  }
}
