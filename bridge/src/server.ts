import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http'
import { randomUUID } from 'node:crypto'
import { createUpstreamAdapter, type UpstreamAdapter } from './upstreamAdapter.js'
import { isJobRequest, type CompanionJobEvent, type CompanionJobRequest, type Job, type Preset } from './types.js'

type Listener = (event: CompanionJobEvent) => void
export interface BridgeOptions { port?: number; host?: string; adapter?: UpstreamAdapter; stepDelayMs?: number }
export interface BridgeHandle { server: Server; port: number; close: () => Promise<void> }

const json = (res: ServerResponse, status: number, value: unknown) => { res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(JSON.stringify(value)) }
const body = async (req: IncomingMessage): Promise<unknown> => { let text = ''; for await (const chunk of req) text += chunk; if (!text.trim()) return undefined; try { return JSON.parse(text) } catch { throw new Error('invalid JSON') } }
const pathId = (path: string, prefix: string) => { const id = path.slice(prefix.length); return id && !id.includes('/') ? decodeURIComponent(id) : undefined }

export function createBridgeServer(options: BridgeOptions = {}): BridgeHandle {
  const adapter = options.adapter ?? createUpstreamAdapter()
  const presets = new Map<string, Preset>()
  const jobs = new Map<string, Job>()
  const listeners = new Map<string, Set<Listener>>()
  const timers = new Map<string, ReturnType<typeof setTimeout>>()
  const delay = options.stepDelayMs ?? 35
  const emit = (event: CompanionJobEvent) => { for (const listener of listeners.get(event.jobId) ?? []) listener(event) }
  const update = (job: Job, patch: Partial<Job>, event?: Omit<CompanionJobEvent, 'jobId'>) => { Object.assign(job, patch, { updatedAt: new Date().toISOString() }); if (event) emit({ jobId: job.id, ...event }) }
  const run = async (job: Job) => {
    if (job.status === 'cancelled') return
    update(job, { status: 'running', progress: 1 }, { stage: 'queued', progress: 1, log: 'Job started' })
    const steps: Array<{ stage: CompanionJobEvent['stage']; progress: number; log: string }> = [
      { stage: 'asr', progress: 18, log: 'Input accepted' }, { stage: 'llm', progress: 48, log: 'Generating reply' }, { stage: 'expression', progress: 60, log: 'Applying expression cue' },
    ]
    if (job.enableVoiceOutput) steps.push({ stage: 'tts', progress: 90, log: 'Synthesizing voice' })
    try {
      for (const step of steps) { await new Promise<void>((resolve) => { const timer = setTimeout(resolve, delay); timers.set(job.id, timer) }); timers.delete(job.id); if (job.status === 'cancelled') return; update(job, { progress: step.progress }, { ...step, emotion: job.emotion }) }
      const result = await adapter.run(job); if (job.status === 'cancelled') return
      update(job, { status: 'completed', progress: 100, reply: result.reply, emotion: result.emotion }, { stage: 'completed', progress: 100, emotion: result.emotion, replyChunk: result.reply, log: 'Job completed' })
    } catch (error) { const message = error instanceof Error ? error.message : 'upstream failure'; update(job, { status: 'failed', progress: 100, error: message }, { stage: 'failed', progress: 100, log: message }) }
  }
  const enqueue = (request: CompanionJobRequest) => { const now = new Date().toISOString(); const job: Job = { ...request, id: randomUUID(), status: 'queued', progress: 0, createdAt: now, updatedAt: now }; jobs.set(job.id, job); queueMicrotask(() => void run(job)); return job }
  const requestHandler = async (req: IncomingMessage, res: ServerResponse) => {
    const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`), path = url.pathname, method = req.method ?? 'GET'
    try {
      if (method === 'GET' && path === '/api/health') return json(res, 200, { status: 'ok', mode: adapter.mode, upstream: adapter.mode === 'proxy' ? 'configured' : 'offline-simulator', queue: { queued: [...jobs.values()].filter(j => j.status === 'queued').length, active: [...jobs.values()].filter(j => j.status === 'running').length, completed: [...jobs.values()].filter(j => j.status === 'completed').length, failed: [...jobs.values()].filter(j => j.status === 'failed').length, cancelled: [...jobs.values()].filter(j => j.status === 'cancelled').length } })
      if (path === '/api/presets' && method === 'GET') return json(res, 200, [...presets.values()])
      if (path === '/api/presets' && method === 'POST') { const value = await body(req); if (!value || typeof value !== 'object' || typeof (value as Preset).name !== 'string' || !(value as Preset).name.trim()) return json(res, 400, { error: 'invalid preset' }); const preset = { ...(value as Preset), id: typeof (value as Preset).id === 'string' && (value as Preset).id ? (value as Preset).id : randomUUID() }; presets.set(preset.id, preset); return json(res, 201, preset) }
      if (path.startsWith('/api/presets/') && method === 'DELETE') { const id = pathId(path, '/api/presets/'); if (!id || !presets.delete(id)) return json(res, 404, { error: 'preset not found' }); return json(res, 200, { deleted: id }) }
      if (path === '/api/jobs' && method === 'GET') return json(res, 200, [...jobs.values()])
      if (path === '/api/jobs' && method === 'POST') { const value = await body(req); if (!isJobRequest(value)) return json(res, 400, { error: 'invalid job request' }); return json(res, 201, enqueue(value)) }
      if (path === '/api/batch' && method === 'POST') { const value = await body(req); const items = Array.isArray(value) ? value : value && typeof value === 'object' && Array.isArray((value as { jobs?: unknown }).jobs) ? (value as { jobs: unknown[] }).jobs : []; if (!items.length || !items.every(isJobRequest)) return json(res, 400, { error: 'batch must contain one or more valid jobs' }); const created = items.map((item) => enqueue(item)); return json(res, 201, { jobs: created.map((job) => job.id), jobIds: created.map((job) => job.id) }) }
      if (path.startsWith('/api/jobs/') && path.endsWith('/cancel') && method === 'POST') { const id = pathId(path, '/api/jobs/'); if (!id) return json(res, 404, { error: 'job not found' }); const job = jobs.get(id); if (!job) return json(res, 404, { error: 'job not found' }); if (job.status === 'queued' || job.status === 'running') { const timer = timers.get(id); if (timer) clearTimeout(timer); update(job, { status: 'cancelled', progress: 100 }, { stage: 'failed', progress: 100, log: 'Job cancelled' }) }; return json(res, 200, job) }
      if (path.startsWith('/api/jobs/') && path.endsWith('/events') && method === 'GET') { const id = pathId(path, '/api/jobs/'); const job = id ? jobs.get(id) : undefined; if (!job) return json(res, 404, { error: 'job not found' }); res.writeHead(200, { 'content-type': 'text/event-stream; charset=utf-8', 'cache-control': 'no-cache', connection: 'keep-alive', 'x-accel-buffering': 'no' }); const write = (event: CompanionJobEvent) => res.write(`event: ${event.stage}\ndata: ${JSON.stringify(event)}\n\n`); const set = listeners.get(id) ?? new Set<Listener>(); set.add(write); listeners.set(id, set); req.on('close', () => { set.delete(write); if (!set.size) listeners.delete(id) }); write({ jobId: id, stage: job.status === 'completed' ? 'completed' : 'queued', progress: job.progress, emotion: job.emotion, log: 'Connected' }); if (job.status === 'completed' || job.status === 'failed' || job.status === 'cancelled') res.end(); return }
      if (path.startsWith('/api/jobs/')) { const id = pathId(path, '/api/jobs/'); const job = id ? jobs.get(id) : undefined; return job ? json(res, 200, job) : json(res, 404, { error: 'job not found' }) }
      return json(res, 404, { error: 'not found' })
    } catch (error) { return json(res, 400, { error: error instanceof Error ? error.message : 'bad request' }) }
  }
  const server = createServer((req, res) => void requestHandler(req, res))
  const host = options.host ?? '127.0.0.1', port = options.port ?? 8787
  server.listen(port, host)
  return { server, port: 0, close: () => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())) }
}
