export type CompanionEmotion = 'neutral' | 'happy' | 'shy' | 'excited' | 'thinking' | 'sleepy'
export type AvatarFormat = 'live2d' | 'vrm' | 'canvas_demo'
export interface CompanionPersona {
  id: string
  name: string
  tagline: string
  avatarFormat: AvatarFormat
  modelPath: string
  systemPrompt: string
  voiceId: string
  speechRate: number
  vadThreshold: number
  defaultEmotion: CompanionEmotion
}
export interface CompanionJobRequest {
  personaId: string
  userText: string
  emotionOverride?: CompanionEmotion
  enableVoiceOutput: boolean
  screenContextNote?: string
}
export interface CompanionJobEvent {
  jobId: string
  stage: 'queued' | 'asr' | 'llm' | 'expression' | 'tts' | 'completed' | 'failed'
  progress: number
  emotion?: CompanionEmotion
  replyChunk?: string
  log?: string
}
export type T = (cn: string, en: string) => string
export type Text = [string, string]
export const expressions = ['happy', 'shy', 'excited', 'thinking', 'sleepy'] as const
export const emotions: Record<CompanionEmotion, Text> = {
  neutral: ['自然', 'Neutral'],
  happy: ['微笑', 'Smile'],
  shy: ['害羞', 'Shy'],
  excited: ['惊讶', 'Surprise'],
  thinking: ['思考', 'Think'],
  sleepy: ['打哈欠', 'Yawn'],
}
export const modes: Text[] = [
  ['桌宠模式', 'Desktop Pet'],
  ['工作室', 'Studio Stage'],
  ['语音专注', 'Voice Focus'],
]
export interface Rig extends CompanionPersona {
  look: number
  copyDepth?: number
  quirks: string
  memory: number
  affection: number
  scale: number
  position: number
  idle: boolean
  overlay: boolean
  asr: string
  pitch: number
  interrupt: boolean
}
export const names: Text[] = [
  ['星野凛', 'Rin Hoshino'],
  ['赛博助手', 'Cyber Assistant'],
  ['深夜自习伴学官', 'Night Tutor'],
]
const tags: Text[] = [
  ['元气桌宠', 'Sunny companion'],
  ['Airi', 'Airi'],
  ['温柔陪伴', 'Gentle study buddy'],
]
const prompts: Text[] = [
  ['活泼开朗，喜欢用小小的鼓励给我加油。', 'Be playful and offer little words of encouragement.'],
  ['简明地帮我理清任务和计划。', 'Help me organize tasks and plans concisely.'],
  ['安静地陪我专注学习，提醒我休息。', 'Keep me company while studying and suggest breaks.'],
]
export function initialRigs(): Rig[] {
  return names.map(([name], look) => ({
    id: ['rin', 'airi', 'yue'][look],
    look,
    name,
    tagline: tags[look][0],
    systemPrompt: prompts[look][0],
    quirks: ['～', '✦', '…'][look],
    memory: 12,
    affection: 80,
    avatarFormat: 'canvas_demo',
    modelPath: '',
    scale: 100,
    position: 0,
    idle: true,
    overlay: false,
    voiceId: ['edge-tts', 'openai-tts', 'baidu-tts'][look],
    speechRate: 1,
    vadThreshold: 0.5,
    asr: 'whisper-local',
    pitch: 0,
    interrupt: true,
    defaultEmotion: 'happy',
  }))
}
export function localized(r: Rig, t: T) {
  const translate = (value: string, pairs: Text[]) =>
    value === pairs[r.look][0] ? t(...pairs[r.look]) : value
  return {
    ...r,
    name: translate(r.name, names) + t(' 副本', ' copy').repeat(r.copyDepth ?? 0),
    tagline: translate(r.tagline, tags),
    systemPrompt: translate(r.systemPrompt, prompts),
  }
}
export const triggers: Text[] = [
  ['提醒我休息一下', 'Remind me to take a break'],
  ['开始专注学习', 'Start a focus session'],
  ['给我一点鼓励', 'Cheer me up'],
]
export interface Message {
  id: string
  personaId: string
  text: Text
  time: string
  user?: boolean
  pinned?: boolean
  emotion?: CompanionEmotion
}
export const clock = (offset = 0) => new Date(Date.now() - offset * 60000).toTimeString().slice(0, 5)
export function welcome(look: number): Text {
  return [
    ['今天也要元气满满哦！一起加油吧～', 'Let’s make today a great day! We’ve got this～'],
    ['Airi 已就绪，需要我帮你安排什么？', 'Airi is ready. What shall we plan?'],
    ['灯光刚刚好，我陪你一起专注吧。', 'The light is just right. Let’s focus together.'],
  ][look] as Text
}
export function sample(r: Rig): Message[] {
  const texts: Text[] = [
    ['早上好呀！今天有什么计划吗？', 'Good morning! Any plans for today?'],
    ['陪我一起工作吧！', 'Keep me company while I work!'],
    welcome(r.look),
  ]
  return texts.map((text, i) => ({
    id: r.id + i,
    personaId: r.id,
    text,
    time: clock(3 - i),
    user: i === 1,
    pinned: i === 0,
  }))
}
export function response(
  r: Rig,
  text: string,
  override?: CompanionEmotion,
): { reply: Text; emotion: CompanionEmotion } {
  let reply: Text
  let mood: CompanionEmotion = r.defaultEmotion
  if (/休息|累|睡|晚安|sleep|break|tired|night/i.test(text)) {
    reply = [
      '先伸个懒腰，看看窗外吧。我在这里等你',
      'Stretch a little and look outside. I’ll be right here',
    ]
    mood = 'sleepy'
  } else if (/谢谢|喜欢|可爱|爱你|love|cute|thank/i.test(text)) {
    reply = ['嘿嘿，被你这么一说，我都有点脸红啦', 'Aww, now you’re making me blush']
    mood = 'shy'
  } else if (/专注|学习|工作|study|focus|work|计划/i.test(text)) {
    reply = [
      '我们先专注 25 分钟吧，你想从哪件事开始？',
      'Let’s focus for 25 minutes. What do you want to start with?',
    ]
    mood = 'thinking'
  } else if (/鼓励|加油|开心|cheer|great|yay|!|！/i.test(text)) {
    reply = ['给你一颗能量星星！今天的你超棒的', 'Here’s a little energy star! You’re doing great']
    mood = 'excited'
  } else if (/你好|早上|hello|\bhi\b|hey/i.test(text)) reply = welcome(r.look)
  else if (r.look === 1)
    reply = [
      '收到。我们把它拆成三个小步骤，先从最简单的开始',
      'Got it. Let’s split that into three steps and start with the easiest',
    ]
  else if (r.look === 2)
    reply = ['慢慢来，我会安静地陪着你', 'Take your time. I’ll stay right here with you']
  else reply = ['嗯嗯，我在听呢。再多告诉我一点吧', 'I’m listening. Tell me a little more']
  return {
    reply: reply.map((s) => (s.endsWith(r.quirks) ? s : s + r.quirks)) as Text,
    emotion: override ?? mood,
  }
}
export function download(messages: Message[], name: string, t: T, format: 'json' | 'md') {
  const rows = messages.map((m) => ({
    time: m.time,
    author: m.user ? t('我', 'Me') : name,
    text: t(...m.text),
    pinned: !!m.pinned,
    emotion: m.emotion,
  }))
  const body =
    format === 'json'
      ? JSON.stringify(rows, null, 2)
      : rows.map((m) => `**${m.author} · ${m.time}**${m.pinned ? ' 📌' : ''}\n\n${m.text}`).join('\n\n')
  const url = URL.createObjectURL(
    new Blob([body], { type: format === 'json' ? 'application/json' : 'text/markdown;charset=utf-8' }),
  )
  const a = document.createElement('a')
  a.href = url
  a.download = `SuperAI-${name}.${format}`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
