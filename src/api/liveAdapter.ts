import type { CompanionJobEvent, CompanionJobRequest } from '../domain'
export const BRIDGE_URL = 'http://127.0.0.1:8787'
export interface LiveAdapter { health(signal?: AbortSignal): Promise<boolean>; enqueue(request: CompanionJobRequest, signal?: AbortSignal): Promise<{ id: string }>; events(id: string, onEvent: (event: CompanionJobEvent) => void, signal?: AbortSignal): Promise<void>; cancel(id: string, signal?: AbortSignal): Promise<void> }
async function parse<T>(response: Response): Promise<T> { if (!response.ok) throw new Error(`bridge request failed (${response.status})`); return response.json() as Promise<T> }
export const liveAdapter: LiveAdapter = {
  async health(signal) { try { return (await fetch(`${BRIDGE_URL}/api/health`, { signal })).ok } catch { return false } },
  async enqueue(request, signal) { return parse(await fetch(`${BRIDGE_URL}/api/jobs`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(request), signal })) },
  async events(id, onEvent, signal) { const response = await fetch(`${BRIDGE_URL}/api/jobs/${encodeURIComponent(id)}/events`, { signal }); if (!response.ok || !response.body) throw new Error('bridge event stream unavailable'); const reader = response.body.getReader(), decoder = new TextDecoder(); let buffer = ''; try { while (true) { const { value, done } = await reader.read(); if (done) break; buffer += decoder.decode(value, { stream: true }); const frames = buffer.split('\n\n'); buffer = frames.pop() ?? ''; for (const frame of frames) { const data = frame.split('\n').find((line) => line.startsWith('data:'))?.slice(5).trim(); if (data) onEvent(JSON.parse(data) as CompanionJobEvent) } } } finally { reader.releaseLock() } },
  async cancel(id, signal) { await parse(await fetch(`${BRIDGE_URL}/api/jobs/${encodeURIComponent(id)}/cancel`, { method: 'POST', signal })) },
}
