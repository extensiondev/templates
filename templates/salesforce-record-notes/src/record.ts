export const RECORD_PATH =
  /\/lightning\/r\/(?:([A-Za-z0-9_]+)\/)?([a-zA-Z0-9]{15}(?:[a-zA-Z0-9]{3})?)\/(?:view|edit)\b/

export type SalesforceRecord = {id: string; type: string; name: string}

export function recordFrom(url: string | undefined, title = ''): SalesforceRecord | null {
  if (!url) return null

  let parsed: URL

  try {
    parsed = new URL(url)
  } catch {
    return null
  }

  const match = `${parsed.pathname}${parsed.hash}`.match(RECORD_PATH)

  if (!match) return null

  const [name] = title.split(' | ')

  return {id: match[2], type: match[1] ?? 'Record', name: name?.trim() || match[2]}
}
