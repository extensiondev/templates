export type Kind = 'card' | 'email' | 'phone'

export type Pattern = {
  label: string
  pattern: RegExp
  valid: (match: string) => boolean
}

const digitsOf = (text: string) => text.replace(/\D/g, '')

function passesLuhn(digits: string) {
  let sum = 0
  let double = false

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i])

    if (double) {
      digit *= 2
      if (digit > 9) digit -= 9
    }

    sum += digit
    double = !double
  }

  return sum % 10 === 0
}

export const PATTERNS: Record<Kind, Pattern> = {
  card: {
    label: 'Card numbers',
    pattern: /(?<![\d-])\d(?:[ -]?\d){12,18}(?![\d-])/g,
    valid: (match) => {
      const digits = digitsOf(match)

      return digits.length >= 13 && digits.length <= 19 && passesLuhn(digits)
    }
  },
  email: {
    label: 'Email addresses',
    pattern:
      /(?<![\w.%+-])[\w.%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}(?![\w-])/g,
    valid: () => true
  },
  phone: {
    label: 'Phone numbers',
    pattern:
      /(?<![\w+.-])(?:\+\d{1,3}[ .-]?)?(?:\(\d{1,4}\)[ .-]?)?\d{2,4}(?:[ .-]\d{2,5}){1,4}(?![\w-])|(?<![\w+])\+\d{10,15}(?!\w)/g,
    valid: (match) => {
      const digits = digitsOf(match)

      if (digits.length < 10 || digits.length > 15) return false

      return !/^\d{1,3}(?:\.\d{1,3}){3}$/.test(match)
    }
  }
}

export const KINDS = Object.keys(PATTERNS) as Kind[]

export const SKIP_SELECTOR = [
  'script',
  'style',
  'noscript',
  'template',
  'textarea',
  'input',
  'select',
  'option',
  'svg',
  '[contenteditable]:not([contenteditable="false"])'
].join(', ')

export type Match = {start: number; end: number; kind: Kind}

export function findMatches(text: string): Match[] {
  const taken: Match[] = []

  for (const kind of KINDS) {
    const {pattern, valid} = PATTERNS[kind]

    for (const found of text.matchAll(pattern)) {
      const start = found.index ?? 0
      const end = start + found[0].length
      const overlaps = taken.some((m) => start < m.end && end > m.start)

      if (!overlaps && valid(found[0])) taken.push({start, end, kind})
    }
  }

  return taken.sort((a, b) => a.start - b.start)
}
