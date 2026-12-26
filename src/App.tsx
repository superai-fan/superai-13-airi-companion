import { useEffect, useState } from 'react'
import {
  AudioLines,
  ChevronDown,
  Focus,
  Maximize2,
  Mic,
  Minimize2,
  Monitor,
  Radio,
  SendHorizontal,
  Settings,
  Square,
  Volume2,
  VolumeX,
  WifiOff,
} from 'lucide-react'
import { defaults, IconButton, Rail, SettingsModal, Switch } from './Controls'
import { Avatar } from './Avatar'
import Activity from './Activity'
import { Face, Skyline } from './Scene'
import {
  emotions,
  expressions,
  initialRigs,
  localized,
  modes,
  triggers,
  welcome,
  type Rig,
  type T,
  type Text,
} from './domain'
import { useDemo } from './useDemo'

const icons = [Monitor, Focus, AudioLines]
const heights = [4, 8, 14, 9, 18, 12, 22, 29, 14, 9, 17, 10, 7, 13, 23, 15, 26, 19, 9, 16, 12, 8, 6, 3]
function Spectrum({ beat, t }: { beat: number; t: T }) {
  return (
    <div className="spectrum" role="img" aria-label={t('模拟语音频谱', 'Simulated voice spectrum')}>
      {heights.map((h, i) => {
        const value = Math.round(h * (0.6 + beat * 0.85 + Math.sin(i + beat * 9) * 0.25))
        return (
          <span key={i} title={`${t('模拟频段', 'Simulated band')} ${i + 1} · ${value}`}>
            <i style={{ height: value }} />
          </span>
        )
      })}
    </div>
  )
}
function Brand() {
  return (
    <svg viewBox="0 0 42 42" className="mark" aria-hidden="true">
      <path
        fill="currentColor"
        d="M14 2H41L33 12H16L13 16H30Q41 16 35 25L25 39H0L7 29H24L27 25H10Q0 25 5 17Z"
      />
      <path fill="#fff" d="M35 28L37 33L42 35L37 37L35 42L33 37L28 35L33 33Z" />
    </svg>
  )
}
const langKey = 'superai.locale'
export default function App() {
  const [en, setEn] = useState(() => localStorage.getItem(langKey) === 'en-US')
  const t: T = (zh, english) => (en ? english : zh)
  const title = t('SuperAI 二次元桌宠', 'SuperAI Airi Companion Studio')
  const [rigs, setRigs] = useState(initialRigs)
  const [active, setActive] = useState('rin')
  const rig = rigs.find((r) => r.id === active)!
  const shown = localized(rig, t)
  const [view, setView] = useState(1)
  const [full, setFull] = useState(false)
  const [live, setLive] = useState(false)
  const [health, setHealth] = useState<'connecting' | 'online' | 'offline'>('connecting')
  const [settings, setSettings] = useState(false)
  const [config, setConfig] = useState(defaults)
  const [voice, setVoice] = useState(true)
  const [handsfree, setHandsfree] = useState(false)
  const [listening, setListening] = useState(false)
  const [draft, setDraft] = useState('')
  const demo = useDemo(rigs)
  const mood = demo.mood(rig)
  const speaking = !!(demo.isSpeaking && demo.current.personaId === active && voice)
  const logs = demo.messages.filter((m) => m.personaId === active)
  if (demo.partial?.personaId === active) logs.push(demo.partial)
  const subtitle = logs.filter((m) => !m.user).at(-1)?.text ?? welcome(rig.look)
  const ready = demo.jobs.length === 0
  const beat = speaking ? demo.beat : listening ? 0.8 : 0
  useEffect(() => {
    document.title = title
    document.documentElement.lang = en ? 'en-US' : 'zh-CN'
    localStorage.setItem(langKey, document.documentElement.lang)
  }, [en, title])
  useEffect(() => {
    if (!live) return
    const ac = new AbortController()
    setHealth('connecting')
    fetch('http://127.0.0.1:8787/api/health', { signal: ac.signal })
      .then((res) => {
        if (!ac.signal.aborted) setHealth(res.ok ? 'online' : 'offline')
      })
      .catch(() => {
        if (!ac.signal.aborted) setHealth('offline')
      })
    return () => ac.abort()
  }, [live])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !document.querySelector('dialog[open]')) setFull(false)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  function choose(r: Rig) {
    setActive(r.id)
    setListening(false)
    setHandsfree(false)
    setDraft('')
  }
  function change(r: Rig) {
    const exists = rigs.some((x) => x.id === r.id)
    setRigs(exists ? rigs.map((x) => (x.id === r.id ? r : x)) : [...rigs, r])
    if (!exists) choose(r)
    if (r.defaultEmotion !== rig.defaultEmotion) demo.express(r.id, r.defaultEmotion)
  }
  function send(s: Text, viaVoice = false) {
    if (live) return
    demo.submit(rig, s, viaVoice, voice, t(...s))
    setListening(false)
  }
  function finishVoice() {
    const text = draft.trim()
    send(text ? [text, text] : triggers[(demo.done.length + 2) % triggers.length], true)
    setDraft('')
  }
  useEffect(() => {
    if (!handsfree || !listening || live) return
    const id = setTimeout(finishVoice, 850 + rig.vadThreshold * 1600)
    return () => clearTimeout(id)
  }, [handsfree, listening, live, rig.vadThreshold, draft])
  const micLabel = listening ? t('结束并发送', 'Finish & send') : t('按住说话', 'Push to talk')
  return (
    <div className={'app view-' + view + (full ? ' expanded' : '')}>
      <header>
        <div className="brand">
          <Brand />
          <h1>{title}</h1>
        </div>
        <label className="active-select pick">
          <i className="dot" />
          <select
            value={active}
            aria-label={t('当前角色', 'Active persona')}
            onChange={(e) => choose(rigs.find((r) => r.id === e.target.value)!)}
          >
            {rigs.map((r) => (
              <option value={r.id} key={r.id}>
                {localized(r, t).name}
              </option>
            ))}
          </select>
          <ChevronDown />
        </label>
        <div className="segmented views">
          {modes.map((v, i) => {
            const Icon = icons[i]
            return (
              <button key={v[0]} aria-pressed={view === i} onClick={() => setView(i)}>
                <Icon />
                {t(...v)}
              </button>
            )
          })}
        </div>
        <div className="top-actions">
          <div className="segmented mode">
            <button aria-pressed={!live} onClick={() => setLive(false)}>
              {t('演示', 'Demo')}
            </button>
            <button
              disabled={!ready}
              aria-pressed={live}
              onClick={() => {
                setListening(false)
                setHandsfree(false)
                setLive(true)
              }}
            >
              {t('实时', 'Live')}
            </button>
          </div>
          <button className="lang" aria-label="中文 / EN" onClick={() => setEn(!en)}>
            <span className={!en ? 'selected' : ''}>中文</span> /{' '}
            <span className={en ? 'selected' : ''}>EN</span>
          </button>
          <IconButton label={t('设置', 'Settings')} onClick={() => setSettings(true)}>
            <Settings />
          </IconButton>
        </div>
      </header>
      <main>
        <Rail t={t} rigs={rigs} rig={rig} choose={choose} change={change} />
        <div className="center">
          <section
            className={'stage panel' + (rig.overlay ? ' transparent-stage' : '')}
            aria-label={t(...modes[view])}
          >
            <Skyline />
            <div className="stage-actions">
              <span className="status">
                <i className="dot" />
                {live
                  ? health === 'online'
                    ? t('桥接在线', 'Connected')
                    : health === 'connecting'
                      ? t('连接中', 'Connecting')
                      : t('桥接离线', 'Offline')
                  : t('舞台在线', 'Stage ready')}
              </span>
              <span className="emotion" data-testid="emotion">
                <Face mood={mood} />
                {t(...emotions[mood])}
              </span>
              <div className="row ml-auto gap-2">
                <IconButton
                  label={voice ? t('静音', 'Mute') : t('开启语音', 'Enable voice')}
                  onClick={() => setVoice(!voice)}
                >
                  {voice ? <Volume2 /> : <VolumeX />}
                </IconButton>
                <IconButton
                  label={full ? t('还原', 'Restore') : t('展开舞台', 'Expand stage')}
                  onClick={() => setFull(!full)}
                >
                  {full ? <Minimize2 /> : <Maximize2 />}
                </IconButton>
              </div>
            </div>
            <button
              className="character"
              aria-label={t('轻触角色', 'Pet companion')}
              onClick={() =>
                demo.express(
                  active,
                  expressions[
                    (expressions.indexOf(mood === 'neutral' ? 'sleepy' : mood) + 1) % expressions.length
                  ],
                )
              }
              style={{ transform: `translateX(${rig.position}%) scale(${rig.scale / 100})` }}
            >
              <Avatar look={rig.look} mood={mood} idle={rig.idle} speaking={speaking} beat={beat} />
            </button>
            <div className="caption">
              <div className="speaker">
                <AudioLines />
                {shown.name}
              </div>
              <p>{listening ? t('正在模拟聆听…', 'Simulating speech input…') : t(...subtitle)}</p>
            </div>
            {live && (
              <div className="live-note">
                <WifiOff />
                {health === 'online'
                  ? t(
                      '桥接已连接，实时任务适配器尚未启用。',
                      'Bridge connected. Live job adapter is not enabled.',
                    )
                  : health === 'offline'
                    ? t('无法连接本地桥接服务。', 'Local bridge is unavailable.')
                    : t('正在检查本地桥接服务…', 'Checking local bridge…')}
                <button className="primary" onClick={() => setLive(false)}>
                  {t('返回演示', 'Back to Demo')}
                </button>
              </div>
            )}
            <div className="expressions">
              {expressions.map((e) => (
                <button key={e} aria-pressed={mood === e} onClick={() => demo.express(active, e)}>
                  <Face mood={e} />
                  {t(...emotions[e])}
                </button>
              ))}
            </div>
          </section>
          <section className="panel console">
            <div className="voice-line">
              <button
                className="primary mic"
                disabled={live}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture?.(e.pointerId)
                  setListening(true)
                }}
                onPointerUp={() => {
                  if (listening) finishVoice()
                }}
                onPointerCancel={() => setListening(false)}
                onClick={(e) => {
                  if (e.detail === 0) {
                    finishVoice()
                  }
                }}
              >
                {listening ? <Square /> : <Mic />}
                {micLabel}
              </button>
              <div className="meter">
                <Spectrum beat={beat} t={t} />
                <span className="mono">
                  {listening ? 'ASR' : speaking ? 'TTS' : 'VAD'} · {rig.vadThreshold.toFixed(1)}
                </span>
              </div>
              <Switch
                label={t('免提模式', 'Hands-free')}
                value={handsfree}
                set={(v) => {
                  if (!live) {
                    setHandsfree(v)
                    setListening(v)
                  }
                }}
              />
            </div>
            <form
              className="composer"
              onSubmit={(e) => {
                e.preventDefault()
                const s = draft.trim()
                if (s) {
                  send([s, s], handsfree || listening)
                  setDraft('')
                }
              }}
            >
              <input
                aria-label={t('消息', 'Message')}
                disabled={live}
                maxLength={500}
                placeholder={t(`和${shown.name}聊点什么吧…`, `Say something to ${shown.name}…`)}
                value={draft}
                onChange={(e) => {
                  setDraft(e.target.value)
                  if (handsfree) setListening(!!e.target.value.trim())
                }}
              />
              <button
                className="primary"
                disabled={live || !draft.trim()}
                aria-label={t('发送', 'Send')}
              >
                <SendHorizontal />
              </button>
            </form>
          </section>
        </div>
        <Activity
          t={t}
          rig={rig}
          rigs={rigs}
          logs={logs}
          demo={demo}
          send={(s) => send(s)}
          live={live}
        />
      </main>
      <footer>
        <div className="row gap-2">
          <Radio />
          {live ? t('实时模式', 'Live mode') : t('离线演示', 'Offline demo')}
          <span className="divider" /> {t('模拟语音', 'Simulated voice')}
        </div>
        <div
          title={t(
            '本软件基于 MIT 许可的 Project AIRI。',
            'Licensed under the MIT License — Copyright (c) 2024-PRESENT Neko Ayaka.',
          )}
        >
          {t('由', 'Powered by')}{' '}
          <a href="https://github.com/moeru-ai/airi" target="_blank" rel="noreferrer">
            Project AIRI · moeru-ai/airi
          </a>{' '}
          (MIT) <span>© 2024–PRESENT Neko Ayaka</span>
        </div>
        <div>{t('桌面工作室界面与桥接层', 'Desktop Studio UI & Bridge Layer')} © SuperAI Studio</div>
      </footer>
      {settings && (
        <SettingsModal t={t} values={config} save={setConfig} close={() => setSettings(false)} />
      )}
    </div>
  )
}
