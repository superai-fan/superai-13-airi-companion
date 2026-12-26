import { useEffect, useState } from 'react'
import {
  clock,
  response,
  sample,
  type CompanionEmotion,
  type CompanionJobEvent,
  type CompanionJobRequest,
  type Message,
  type Rig,
  type Text,
} from './domain'

type Job = CompanionJobRequest & {
  id: string
  text: Text
  reply: Text
  emotion: CompanionEmotion
  speed: number
  progress: number
  voice: boolean
}
export function stageOf(j: Job): CompanionJobEvent['stage'] {
  if (j.progress === 100) return 'completed'
  if (!j.progress) return 'queued'
  if (j.voice && j.progress < 18) return 'asr'
  if (j.progress < 48) return 'llm'
  if (j.progress < 60) return 'expression'
  return j.enableVoiceOutput ? 'tts' : 'llm'
}
export function useDemo(rigs: Rig[]) {
  const [messages, setMessages] = useState<Message[]>(() => rigs.flatMap(sample))
  const [jobs, setJobs] = useState<Job[]>([])
  const [done, setDone] = useState<Job[]>([])
  const [overrides, setOverrides] = useState<Record<string, CompanionEmotion | undefined>>({})
  const current = jobs[0]
  const progress = current?.progress ?? 0
  const isSpeaking = current && stageOf(current) === 'tts'
  const beat = isSpeaking ? Math.abs(Math.sin(progress * 1.83)) : 0
  const chunk = (s: string) =>
    Array.from(s)
      .slice(0, Math.ceil((s.length * Math.max(0, progress - (current?.voice ? 18 : 4))) / 72))
      .join('')
  const partial: Message | undefined =
    current && progress > (current.voice ? 18 : 4)
      ? {
          id: current.id,
          personaId: current.personaId,
          text: [chunk(current.reply[0]), chunk(current.reply[1])],
          time: clock(),
        }
      : undefined
  useEffect(() => {
    if (!current) return
    if (progress === 100) {
      const { id, personaId, reply, emotion } = current
      setMessages((old) => [...old, { id, personaId, text: reply, time: clock(), emotion }])
      setDone((old) => [current, ...old].slice(0, 12))
      setJobs((old) => old.slice(1))
      return
    }
    const timer = setTimeout(
      () =>
        setJobs((old) =>
          old.map((j) => (j.id === current.id ? { ...j, progress: Math.min(100, j.progress + 2) } : j)),
        ),
      isSpeaking ? 95 / current.speed : 72,
    )
    return () => clearTimeout(timer)
  }, [current, progress, isSpeaking])
  function submit(rig: Rig, text: Text, voice: boolean, output: boolean, userText: string) {
    const id = crypto.randomUUID(),
      personaId = rig.id
    const next: Job = {
      id,
      personaId,
      text,
      voice,
      enableVoiceOutput: output,
      userText,
      emotionOverride: overrides[personaId],
      speed: rig.speechRate,
      progress: 0,
      ...response(rig, userText, overrides[personaId]),
    }
    setOverrides((old) => ({ ...old, [personaId]: undefined }))
    setMessages((old) => [...old, { id: id + '-user', personaId, text, time: clock(), user: true }])
    setJobs((old) => [
      ...(voice && rig.interrupt ? old.filter((j) => j.personaId !== personaId) : old),
      next,
    ])
  }
  function mood(rig: Rig): CompanionEmotion {
    if (overrides[rig.id]) return overrides[rig.id]!
    if (current?.personaId === rig.id) return progress < 48 ? 'thinking' : current.emotion
    return done.find((j) => j.personaId === rig.id)?.emotion ?? rig.defaultEmotion
  }
  function pin(id: string) {
    setMessages((old) => old.map((m) => (m.id === id ? { ...m, pinned: !m.pinned } : m)))
  }
  function forget(id: string) {
    setMessages((old) => old.filter((m) => m.id !== id))
  }
  function cancel(id: string) {
    setJobs((old) => old.filter((j) => j.id !== id))
  }
  function express(id: string, emotion: CompanionEmotion) {
    setOverrides((old) => ({ ...old, [id]: emotion }))
  }
  return {
    jobs,
    current,
    done,
    partial,
    isSpeaking,
    beat,
    messages,
    submit,
    mood,
    pin,
    forget,
    cancel,
    express,
  }
}
export type Demo = ReturnType<typeof useDemo>
