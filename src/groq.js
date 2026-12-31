export const MAX_MESSAGE_LENGTH = 10000
const ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions'
export const GROQ_MODELS = ['openai/gpt-oss-20b', 'openai/gpt-oss-120b']
export const isKeyReady = key => typeof key === 'string' && /^gsk_[A-Za-z0-9_-]{10,}$/.test(key.trim())

export async function askGroq({ apiKey, prompt, messages, signal, fetcher = fetch }) {
  if (!isKeyReady(apiKey)) throw new Error('Enter your own valid Groq API key.')
  if (typeof prompt !== 'string' || !Array.isArray(messages) || !messages.length || messages.some(m => !['user','assistant'].includes(m.role) || typeof m.content !== 'string')) throw new Error('Invalid conversation.')
  if (messages.at(-1).role !== 'user' || messages.at(-1).content.length > MAX_MESSAGE_LENGTH) throw new Error('Enter a shorter user message.')
  for (const model of GROQ_MODELS) {
  let res
  try {
    res = await fetcher(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey.trim()}` },
      body: JSON.stringify({
        model,
        messages: [{ role: 'system', content: prompt }, ...messages.slice(-21).map(m => ({ role:m.role,content:m.content.slice(0, MAX_MESSAGE_LENGTH) }))],
        max_completion_tokens: 3072, reasoning_effort: 'low', temperature: 0.7
      }),
      signal
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('Could not reach Groq. Check your connection and retry.')
  }
  if (!res.ok) {
    if (res.status === 401 || res.status === 403) throw new Error('Groq rejected the API key. Verify your key and permissions.')
    if (res.status === 429) throw new Error('Groq rate limit reached. Wait or check your account limits.')
    if ((res.status === 404 || res.status >= 500) && model !== GROQ_MODELS.at(-1)) continue
    throw new Error(`Groq request failed (HTTP ${res.status}). Try again or check model availability.`)
  }
  const data = await res.json().catch(() => null)
  const reply = data?.choices?.[0]?.message?.content
  if (typeof reply !== 'string' || !reply.trim()) throw new Error('No usable response received. Please retry.')
  return reply
  }
  throw new Error('Groq models are unavailable for this key. Try again later.')
}
