export type ProviderId = 'openai' | 'anthropic'

export type Message = {role: 'user' | 'assistant'; content: string}

type Provider = {
  label: string
  endpoint: string
  defaultModel: string
  keyPlaceholder: string
  request: (
    key: string,
    model: string,
    system: string,
    messages: Message[]
  ) => RequestInit
  reply: (json: any) => string
}

export const PROVIDERS: Record<ProviderId, Provider> = {
  openai: {
    label: 'OpenAI',
    endpoint: 'https://api.openai.com/v1/chat/completions',
    defaultModel: 'gpt-4o-mini',
    keyPlaceholder: 'sk-...',
    request: (key, model, system, messages) => ({
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${key}`
      },
      body: JSON.stringify({
        model,
        messages: [{role: 'system', content: system}, ...messages]
      })
    }),
    reply: (json) => json?.choices?.[0]?.message?.content ?? ''
  },
  anthropic: {
    label: 'Anthropic',
    endpoint: 'https://api.anthropic.com/v1/messages',
    defaultModel: 'claude-haiku-4-5',
    keyPlaceholder: 'sk-ant-...',
    request: (key, model, system, messages) => ({
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({model, max_tokens: 1024, system, messages})
    }),
    reply: (json) =>
      (json?.content ?? [])
        .filter((part: {type?: string}) => part.type === 'text')
        .map((part: {text: string}) => part.text)
        .join('')
  }
}

export const PROVIDER_IDS = Object.keys(PROVIDERS) as ProviderId[]

export async function ask(
  provider: ProviderId,
  key: string,
  model: string,
  system: string,
  messages: Message[]
): Promise<string> {
  const {endpoint, defaultModel, label, request, reply} = PROVIDERS[provider]
  const response = await fetch(
    endpoint,
    request(key, model || defaultModel, system, messages)
  )
  const json = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(json?.error?.message || `${label} answered ${response.status}`)
  }

  return reply(json)
}
