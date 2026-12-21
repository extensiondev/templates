// The rules preview.extension.dev reads before it serves a stand-in page:
// a stand-in loads nothing, so no script, no handler and no address but its
// own fragments. Copied from preview, so a change there is copied here too.
const STAND_IN_REFUSALS = [
  [/<script\b[^>]*>?/i, "a script"],
  [/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]*)/i, "an event handler attribute"],
  [/<(?:link|base|iframe|frame|object|embed|portal)\b[^>]*>?/i, "an element that loads another document"],
  [/<meta\b[^>]*http-equiv[^>]*>?/i, "a meta http-equiv"],
  [/\s(?:src|srcset|poster|action|formaction|background)\s*=\s*(?!["']?data:)(?:"[^"]*"|'[^']*'|[^\s>]*)/i, "an address outside the page"],
  [/\s(?:xlink:)?href\s*=\s*(?!["']?#)(?:"[^"]*"|'[^']*'|[^\s>]*)/i, "a link to anything but a fragment"],
  [/@import[^;]*;?/i, "a stylesheet import"],
  [/url\(\s*(?!["']?(?:data:|#))[^)]*\)?/i, "a url() outside the page"],
]

const EXCERPT_MAX = 120

export function standInRefusal(html) {
  for (const [pattern, reason] of STAND_IN_REFUSALS) {
    const found = pattern.exec(html)

    if (!found) continue

    const text = found[0].trim().replace(/\s+/g, ' ')
    const excerpt =
      text.length > EXCERPT_MAX ? `${text.slice(0, EXCERPT_MAX)}...` : text
    const line = html.slice(0, found.index).split('\n').length

    return `holds ${reason}: ${excerpt} on line ${line}`
  }

  return null
}

// Ours, on top of preview's rules: a stand-in is drawn under another site's
// address, so it may never hold anything that could collect a sign-in.
const SIGN_IN_REFUSALS = [
  [/<form\b[^>]*>?/i, "a form"],
  [/<input\b[^>]*\btype\s*=\s*["']?(?:password|email|tel)\b[^>]*>?/i, "a sign-in field"],
  [/\bautocomplete\s*=\s*["']?[^"'>]*(?:username|password|one-time-code)/i, "a sign-in field"],
]

export function signInRefusal(html) {
  for (const [pattern, reason] of SIGN_IN_REFUSALS) {
    const found = pattern.exec(html)

    if (found) return `holds ${reason} on line ${html.slice(0, found.index).split('\n').length}`
  }

  return null
}

export function missingSampleLabel(html) {
  return /<body[^>]*>\s*<p class="sample-note">[^<]*from extension\.dev[^<]*It is not [^<]+<\/p>/i.test(html)
    ? null
    : 'does not open with the "sample page from extension.dev" line'
}
