export type Status = 'sourced' | 'unsourced' | 'flagged'

export type Claim = {claim: string; quote: string; status: Status}

export const MAX_CLAIMS = 10

export const CLAIMS_PROMPT = [
  `List up to ${MAX_CLAIMS} of the main factual claims this page makes.`,
  'Answer with a JSON array only, no other text. Each item has two fields:',
  '"claim": the claim in under 15 words, in your own words;',
  '"quote": 5 to 25 words copied exactly, character for character, from the page text where the claim is made, without the [source] or [citation needed] markers.'
].join('\n')

function sentenceAround(text: string, at: number, length: number) {
  const start = Math.max(text.lastIndexOf('. ', at), text.lastIndexOf('\n', at)) + 1
  const stops = ['. ', '\n'].map((stop) => text.indexOf(stop, at + length)).filter((i) => i >= 0)
  const end = stops.length ? Math.min(...stops) + 1 : text.length
  const trailing = /^(\s*\[(?:source|citation needed)\])+/.exec(text.slice(end))

  return text.slice(start, end + (trailing?.[0].length ?? 0))
}

function locate(text: string, quote: string) {
  const words = quote.trim().split(/\s+/).map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const pattern = new RegExp(words.join('\\s+(?:\\[(?:source|citation needed)\\]\\s*)?'))
  const match = pattern.exec(text)

  return match ? {at: match.index, length: match[0].length} : null
}

export function parseClaims(answer: string): Array<{claim: string; quote: string}> {
  const json = answer.slice(answer.indexOf('['), answer.lastIndexOf(']') + 1)
  const list = JSON.parse(json) as unknown

  if (!Array.isArray(list)) throw new Error('The answer was not a list of claims.')

  return list
    .filter((item) => typeof item?.claim === 'string' && typeof item?.quote === 'string')
    .slice(0, MAX_CLAIMS)
}

export function markClaims(text: string, found: Array<{claim: string; quote: string}>): Claim[] {
  const marked: Claim[] = []

  for (const {claim, quote} of found) {
    const found = locate(text, quote)

    if (!found) continue

    const sentence = sentenceAround(text, found.at, found.length)
    const status: Status = sentence.includes('[citation needed]')
      ? 'flagged'
      : sentence.includes('[source]')
        ? 'sourced'
        : 'unsourced'

    marked.push({claim, quote, status})
  }

  return marked
}
