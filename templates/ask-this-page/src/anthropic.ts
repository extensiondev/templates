const ENDPOINT = 'https://api.anthropic.com/v1/messages'
const MAX_TOKENS = 1024

export async function ask(
  key: string,
  model: string,
  system: string,
  prompt: string
): Promise<string> {
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': key,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    },
    body: JSON.stringify({
      model,
      max_tokens: MAX_TOKENS,
      system,
      messages: [{role: 'user', content: prompt}]
    })
  })
  const json = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(json?.error?.message || `Anthropic answered ${response.status}`)
  }

  return (json?.content ?? [])
    .filter((part: {type?: string}) => part.type === 'text')
    .map((part: {text: string}) => part.text)
    .join('')
}
