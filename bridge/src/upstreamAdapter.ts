import type { CompanionJobRequest } from './types.js'
export interface UpstreamResult { reply: string; emotion: NonNullable<CompanionJobRequest['emotionOverride']> }
export interface UpstreamAdapter { readonly mode: 'mock' | 'proxy'; run(request: CompanionJobRequest): Promise<UpstreamResult> }
const fallback = (request: CompanionJobRequest): UpstreamResult => ({ reply: `AIRI mock reply: ${request.userText}`, emotion: request.emotionOverride ?? 'happy' })
export function createUpstreamAdapter(baseUrl = process.env.UPSTREAM_BASE_URL): UpstreamAdapter {
  if (!baseUrl) return { mode: 'mock', run: async (request) => fallback(request) }
  return {
    mode: 'proxy',
    async run(request) {
      const response = await fetch(new URL('/api/companion', baseUrl), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(request) })
      if (!response.ok) throw new Error(`upstream responded ${response.status}`)
      const value = await response.json() as Partial<UpstreamResult>
      if (typeof value.reply !== 'string' || typeof value.emotion !== 'string') throw new Error('invalid upstream response')
      return { reply: value.reply, emotion: value.emotion as UpstreamResult['emotion'] }
    },
  }
}
