import { useEffect, useRef, useState } from 'react'
import {
  AudioLines,
  Check,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  Download,
  FileJson,
  FileText,
  History,
  ListChecks,
  MessageCircle,
  MonitorPlay,
  Pin,
  PinOff,
  Play,
  ScanFace,
  Trash2,
  UserRound,
  X,
} from 'lucide-react'
import { IconButton, Modal, Portrait } from './Controls'
import { download, localized, triggers, type Rig, type T, type Text, type Message } from './domain'
import { stageOf, type Demo } from './useDemo'

interface Props {
  t: T
  rig: Rig
  rigs: Rig[]
  demo: Demo
  logs: Message[]
  send: (s: Text) => void
  live: boolean
}
const stages = [
  { label: ['语音识别', 'Speech recognition'], key: 'asr', icon: AudioLines, from: 0, to: 18 },
  { label: ['对话生成', 'Generate reply'], key: 'llm', icon: MessageCircle, from: 18, to: 48 },
  { label: ['表情驱动', 'Animate expression'], key: 'expression', icon: ScanFace, from: 48, to: 60 },
  { label: ['语音合成', 'Synthesize voice'], key: 'tts', icon: AudioLines, from: 60, to: 100 },
] as const
export default function Activity({ t, rig, rigs, demo, logs, send, live }: Props) {
  const [menu, setMenu] = useState(false)
  const [pinned, setPinned] = useState(false)
  const [showTasks, setShowTasks] = useState(false)
  const [tools, setTools] = useState(false)
  const [selected, setSelected] = useState<Message>()
  const scroll = useRef<HTMLDivElement>(null)
  const job = demo.current ?? demo.done[0]
  const active = demo.current
  const persona = localized(rig, t)
  const last = logs.at(-1)
  useEffect(() => {
    if (scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight
  }, [rig.id, last?.id, last?.text[0], pinned])
  const list = pinned ? logs.filter((m) => m.pinned) : logs
  const qName = (id: string) => localized(rigs.find((r) => r.id === id) ?? rig, t).name
  return (
    <aside className="activity" aria-label={t('记忆与任务', 'Memory and tasks')}>
      <section className="panel memory">
        <div className="section-heading">
          <History />
          <h2>{t('对话记忆', 'Memory log')}</h2>
          <div
            className="relative"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setMenu(false)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') setMenu(false)
            }}
          >
            <button className="export" aria-expanded={menu} onClick={() => setMenu(!menu)}>
              <Download />
              {t('导出', 'Export')}
              <ChevronDown />
            </button>
            {menu && (
              <div className="popover">
                {(['json', 'md'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    onClick={() => {
                      download(logs, persona.name, t, fmt)
                      setMenu(false)
                    }}
                  >
                    {fmt === 'json' ? <FileJson /> : <FileText />}
                    {fmt === 'json' ? 'JSON' : 'Markdown'}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="tabs">
          <button aria-pressed={!pinned} onClick={() => setPinned(false)}>
            {t('全部对话', 'All chats')}
          </button>
          <button aria-pressed={pinned} onClick={() => setPinned(true)}>
            <Pin />
            {t('已固定', 'Pinned')}
            <small>{logs.filter((m) => m.pinned).length}</small>
          </button>
        </div>
        <div className="logs" ref={scroll}>
          {!list.length && (
            <div className="empty">
              {pinned
                ? t('还没有固定的记忆', 'No pinned memories')
                : t('发一条消息开始对话', 'Send a message to begin')}
            </div>
          )}
          {list.map((m) => (
            <article className="entry" key={m.id}>
              {m.user ? (
                <span className="userpic">
                  <UserRound />
                </span>
              ) : (
                <Portrait look={rig.look} />
              )}
              <div className="flex-1 min-w-0">
                <div className="row gap-2">
                  <strong className="truncate">{m.user ? t('我', 'Me') : persona.name}</strong>
                  <time>{m.time}</time>
                  {m.id !== demo.partial?.id && (
                    <div className="row ml-auto">
                      <IconButton
                        label={m.pinned ? t('取消固定', 'Unpin') : t('固定记忆', 'Pin memory')}
                        onClick={() => demo.pin(m.id)}
                        active={m.pinned}
                      >
                        <Pin />
                      </IconButton>
                    </div>
                  )}
                </div>
                <button
                  className="bubble"
                  onClick={() => setSelected(m)}
                  disabled={m.id === demo.partial?.id}
                >
                  {t(...m.text)}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="panel pipeline">
        <div className="section-heading">
          <ListChecks />
          <h2>{t('任务队列', 'Task queue')}</h2>
          <button className="queue-count" onClick={() => setShowTasks(true)}>
            {demo.jobs.length} {t('进行中', 'active')}
            <ChevronRight />
          </button>
        </div>
        <div className="row between task-status">
          <span className="row gap-2">
            <i className="dot" />
            {active ? t('对话处理中', 'Processing turn') : t('对话已完成', 'Turn complete')}
          </span>
          <span className="mono">{job?.progress ?? 100}%</span>
        </div>
        <progress aria-label={t('任务进度', 'Task progress')} value={job?.progress ?? 100} max="100" />
        <div className="steps">
          {stages
            .filter(
              (s) =>
                (s.key !== 'asr' || job?.voice) && (s.key !== 'tts' || (job?.enableVoiceOutput ?? true)),
            )
            .map(({ label, key, icon: Icon, to }) => {
              const finished = !active || active.progress >= to,
                running = active && !finished && stageOf(active) === key
              return (
                <div className="row gap-2" key={key}>
                  <Icon />
                  <span>{t(label[0], label[1])}</span>
                  <span
                    className={'result ml-auto ' + (running ? 'processing' : finished ? 'finished' : '')}
                  >
                    {finished ? (
                      <>
                        <CircleCheck />
                        {t('已完成', 'Done')}
                      </>
                    ) : running ? (
                      t('运行中', 'Running')
                    ) : (
                      t('等待中', 'Pending')
                    )}
                  </span>
                </div>
              )
            })}
        </div>
      </section>
      <button className="panel tools" onClick={() => setTools(true)}>
        <MonitorPlay />
        {t('桌面触发器', 'Desktop triggers')}
        <ChevronRight className="ml-auto" />
      </button>
      {selected && (
        <Modal
          t={t}
          title={selected.user ? t('我的消息', 'My message') : persona.name}
          close={() => setSelected(undefined)}
        >
          <time>{selected.time}</time>
          <p className="my-4 break-words">{t(...selected.text)}</p>
          <div className="row gap-2 flex-wrap">
            <button
              className="secondary"
              onClick={() => {
                demo.pin(selected.id)
                setSelected(undefined)
              }}
            >
              {selected.pinned ? <PinOff /> : <Pin />}
              {selected.pinned ? t('取消固定', 'Unpin') : t('固定记忆', 'Pin memory')}
            </button>
            <button
              className="secondary"
              onClick={() => {
                demo.forget(selected.id)
                setSelected(undefined)
              }}
            >
              <Trash2 />
              {t('忘记', 'Forget')}
            </button>
            <button
              className="primary ml-auto"
              disabled={live}
              onClick={() => {
                send(selected.text)
                setSelected(undefined)
              }}
            >
              <Play />
              {t('作为消息发送', 'Send as message')}
            </button>
          </div>
        </Modal>
      )}
      {showTasks && (
        <Modal t={t} title={t('任务队列', 'Task queue')} close={() => setShowTasks(false)}>
          <div className="stack">
            {[...demo.jobs, ...demo.done].map((j) => (
              <div className="row gap-3" key={j.id}>
                <span className="flex-1 truncate">
                  {qName(j.personaId)} · {t(...j.text)}
                </span>
                <span className="mono">{j.progress}%</span>
                {j.progress < 100 ? (
                  <IconButton label={t('取消任务', 'Cancel task')} onClick={() => demo.cancel(j.id)}>
                    <X />
                  </IconButton>
                ) : (
                  <Check className="text-lime" />
                )}
              </div>
            ))}
            {!job && (
              <p className="muted">
                {t('暂无新任务。发送消息即可开始。', 'No new jobs. Send a message to begin.')}
              </p>
            )}
          </div>
        </Modal>
      )}
      {tools && (
        <Modal t={t} title={t('桌面触发器', 'Desktop triggers')} close={() => setTools(false)}>
          <p className="muted mb-4">
            {t(
              '模拟桌面事件，向角色发送提示。不会读取屏幕。',
              'Simulate a desktop event by sending a prompt. No screen capture.',
            )}
          </p>
          <div className="stack">
            {triggers.map((txt) => (
              <button
                key={txt[0]}
                className="secondary"
                disabled={live}
                onClick={() => {
                  send(txt)
                  setTools(false)
                }}
              >
                <Play />
                {t(...txt)}
              </button>
            ))}
          </div>
        </Modal>
      )}
    </aside>
  )
}
