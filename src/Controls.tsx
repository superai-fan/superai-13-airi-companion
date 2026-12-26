import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  Layers3,
  Mic2,
  Pencil,
  Plus,
  SlidersHorizontal,
  UsersRound,
  X,
} from 'lucide-react'
import { Avatar } from './Avatar'
import { emotions, localized, type Rig, type T, type Text } from './domain'

export function IconButton({
  label,
  children,
  onClick,
  active = false,
}: {
  label: string
  children: ReactNode
  onClick: () => void
  active?: boolean
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className={'icon-btn' + (active ? ' on' : '')}
      onClick={onClick}
    >
      {children}
    </button>
  )
}
export function Switch({
  label,
  value,
  set,
}: {
  label: string
  value: boolean
  set: (v: boolean) => void
}) {
  return (
    <button type="button" className="switch-line" role="switch" aria-checked={value} onClick={() => set(!value)}>
      {label}
      <span className="switch" />
    </button>
  )
}
export function Modal({
  t,
  title,
  children,
  close,
}: {
  t: T
  title: string
  children: ReactNode
  close: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const d = dialog.current!
    if (d.showModal) d.showModal()
    else d.setAttribute('open', '')
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.isComposing) return
      e.preventDefault()
      e.stopPropagation()
      close()
    }
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('keydown', escape)
      d.close?.()
    }
  }, [])
  return (
    <dialog
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
      ref={dialog}
      aria-label={title}
    >
      <section>
        <div className="row between mb-5">
          <h2>{title}</h2>
          <IconButton label={t('关闭', 'Close')} onClick={close}>
            <X />
          </IconButton>
        </div>
        {children}
      </section>
    </dialog>
  )
}
export const defaults = {
  upstreamBaseUrl: '',
  llmBaseUrl: '',
  llmApiKey: '',
  llmModel: '',
  baiduTtsApiKey: '',
  baiduTtsSecretKey: '',
  bytedanceVideoApiKey: '',
  ocrApiKey: '',
}
const fields: Record<keyof typeof defaults, [string, string, string?]> = {
  upstreamBaseUrl: ['本地上游地址', 'Local Upstream URL', 'http://127.0.0.1:5173 / ws://127.0.0.1:6121'],
  llmBaseUrl: ['OpenAI 兼容接口地址', 'OpenAI-compatible Base URL', 'https://api.openai.com/v1'],
  llmApiKey: ['OpenAI API 密钥', 'OpenAI API Key'],
  llmModel: ['模型名称', 'Model', 'gpt-4o-mini / deepseek-chat / qwen-plus'],
  baiduTtsApiKey: ['百度语音 API 密钥', 'Baidu TTS API Key'],
  baiduTtsSecretKey: ['百度语音私钥', 'Baidu TTS Secret Key'],
  bytedanceVideoApiKey: ['字节视频 API 密钥', 'ByteDance Video API Key'],
  ocrApiKey: ['文字识别 API 密钥', 'OCR API Key'],
}
export function SettingsModal({
  t,
  values,
  save,
  close,
}: {
  t: T
  values: typeof defaults
  save: (v: typeof defaults) => void
  close: () => void
}) {
  const [form, setForm] = useState(values)
  return (
    <Modal t={t} title={t('设置', 'Settings')} close={close}>
      <form
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault()
          save(form)
          close()
        }}
      >
        <p className="muted mb-4">
          {t(
            '仅保存在本次会话中。演示模式不会发送任何配置。',
            'Kept in memory for this session only. Demo mode never sends these values.',
          )}
        </p>
        <div className="form-grid">
          {(Object.keys(fields) as (keyof typeof defaults)[]).map((k, i) => {
            const [cn, en, hint] = fields[k]
            return (
              <label key={k} className={i < 2 ? 'wide' : ''}>
                {t(cn, en)}
                <input
                  name={k}
                  type="password"
                  autoComplete="new-password"
                  placeholder={hint || t('留空或输入密钥', 'Leave blank or enter key')}
                  value={form[k]}
                  onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                />
              </label>
            )
          })}
        </div>
        <FormActions t={t} close={close} />
      </form>
    </Modal>
  )
}
function FormActions({ t, close }: { t: T; close: () => void }) {
  return (
    <div className="row justify-end gap-2 mt-6">
      <button type="button" onClick={close} className="secondary">
        {t('取消', 'Cancel')}
      </button>
      <button className="primary">
        <Check />
        {t('保存', 'Save')}
      </button>
    </div>
  )
}
function Range({
  label,
  value,
  min,
  max,
  step = 1,
  suffix = '',
  set,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  suffix?: string
  set: (n: number) => void
}) {
  return (
    <label className="slider">
      <span>{label}</span>
      <input
        type="range"
        aria-label={label}
        value={value}
        min={min}
        max={max}
        step={step}
        style={{
          background: `linear-gradient(to right,var(--lime) ${((value - min) / (max - min)) * 100}%,#353946 0)`,
        }}
        onChange={(e) => set(+e.target.value)}
      />
      <output>
        {step < 1 ? value.toFixed(1) : value}
        {suffix}
      </output>
    </label>
  )
}
function Select({
  label,
  value,
  items,
  set,
}: {
  label: string
  value: string
  items: string[]
  set: (v: string) => void
}) {
  return (
    <label className="inline-control">
      {label}
      <span className="pick">
        <select value={value} onChange={(e) => set(e.target.value)}>
          {items.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <ChevronDown />
      </span>
    </label>
  )
}
type EditMode = 'create' | 'edit' | 'model' | 'voice'
interface Props {
  t: T
  rig: Rig
  rigs: Rig[]
  change: (r: Rig) => void
  choose: (r: Rig) => void
}
function Editor({
  mode,
  t,
  rig,
  change,
  close,
}: { mode: EditMode; close: () => void } & Pick<Props, 't' | 'rig' | 'change'>) {
  const [draft, update] = useState<Rig>(() =>
    mode === 'create'
      ? {
          ...rig,
          id: crypto.randomUUID(),
          name: '',
          copyDepth: 0,
          tagline: '',
          systemPrompt: '',
          modelPath: '',
          avatarFormat: 'canvas_demo',
        }
      : rig,
  )
  const patch = (p: Partial<Rig>) => update({ ...draft, ...p })
  const titles: Record<EditMode, Text> = {
    create: ['创建角色', 'New persona'],
    edit: ['编辑角色', 'Edit persona'],
    model: ['模型设置', 'Model setup'],
    voice: ['语音设置', 'Voice setup'],
  }
  const shown = localized(draft, t)
  return (
    <Modal t={t} title={t(...titles[mode])} close={close}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          change(draft)
          close()
        }}
      >
        {mode === 'model' ? (
          <div className="stack">
            <p className="muted">
              {t(
                '仅配置模型槽位。演示模式始终使用内置插画，透明叠加仅在舞台内预览。',
                'Model slot only. Demo uses the built-in illustration and previews transparency on stage.',
              )}
            </p>
            <label>
              {t('模型格式', 'Model format')}
              <select
                value={draft.avatarFormat}
                onChange={(e) =>
                  patch({ avatarFormat: e.target.value as Rig['avatarFormat'], modelPath: '' })
                }
              >
                <option value="canvas_demo">{t('内置演示', 'Built-in demo')}</option>
                <option value="live2d">Live2D (.model3.json)</option>
                <option value="vrm">VRM (.vrm)</option>
              </select>
            </label>
            {draft.avatarFormat !== 'canvas_demo' && (
              <label>
                {t('选择本地模型', 'Select local model')}
                <input
                  type="file"
                  accept={draft.avatarFormat === 'vrm' ? '.vrm' : '.json'}
                  onChange={(e) => patch({ modelPath: e.target.files?.[0]?.name ?? '' })}
                />
                {draft.modelPath}
              </label>
            )}
            <Range
              label={t('水平位置', 'Position')}
              min={-50}
              max={50}
              value={draft.position}
              set={(position) => patch({ position })}
              suffix="%"
            />
            <Switch
              label={t('透明桌宠叠加', 'Transparent overlay')}
              value={draft.overlay}
              set={(overlay) => patch({ overlay })}
            />
          </div>
        ) : mode === 'voice' ? (
          <div className="stack">
            <Select
              label={t('语音识别', 'ASR engine')}
              items={['whisper-local', 'openai-whisper', 'web-speech']}
              value={draft.asr}
              set={(asr) => patch({ asr })}
            />
            <Select
              label={t('语音合成', 'TTS provider')}
              items={['edge-tts', 'openai-tts', 'baidu-tts', 'elevenlabs-compat']}
              value={draft.voiceId}
              set={(voiceId) => patch({ voiceId })}
            />
            <Range
              label={t('音调', 'Pitch')}
              value={draft.pitch}
              min={-12}
              max={12}
              set={(pitch) => patch({ pitch })}
            />
            <Switch
              label={t('说话时打断回复', 'Interrupt on speech')}
              value={draft.interrupt}
              set={(interrupt) => patch({ interrupt })}
            />
          </div>
        ) : (
          <div className="form-grid">
            <label>
              {t('角色名称', 'Name')}
              <input
                required
                pattern=".*\S.*"
                value={shown.name}
                maxLength={32}
                onChange={(e) => patch({ name: e.target.value, copyDepth: 0 })}
              />
            </label>
            <label>
              {t('角色简介', 'Tagline')}
              <input value={shown.tagline} onChange={(e) => patch({ tagline: e.target.value })} />
            </label>
            <label className="wide">
              {t('系统提示词', 'System prompt')}
              <textarea
                rows={3}
                value={shown.systemPrompt}
                onChange={(e) => patch({ systemPrompt: e.target.value })}
              />
            </label>
            <label>
              {t('口头禅', 'Speech quirk')}
              <input value={draft.quirks} onChange={(e) => patch({ quirks: e.target.value })} />
            </label>
            <label>
              {t('初始情绪', 'Default mood')}
              <select
                value={draft.defaultEmotion}
                onChange={(e) => patch({ defaultEmotion: e.target.value as Rig['defaultEmotion'] })}
              >
                {Object.entries(emotions).map(([key, v]) => (
                  <option key={key} value={key}>
                    {t(...v)}
                  </option>
                ))}
              </select>
            </label>
            <div className="wide">
              <Range
                label={t('记忆窗口', 'Memory window')}
                min={1}
                max={64}
                value={draft.memory}
                set={(memory) => patch({ memory })}
              />
            </div>
            <div className="wide">
              <Range
                label={t('好感度', 'Affection')}
                min={0}
                max={100}
                value={draft.affection}
                set={(affection) => patch({ affection })}
              />
            </div>
          </div>
        )}
        <FormActions t={t} close={close} />
      </form>
    </Modal>
  )
}
export function Portrait({ look }: { look: number }) {
  return (
    <span className={'portrait look' + look}>
      <Avatar look={look} portrait />
    </span>
  )
}
export function Rail({ t, rig, rigs, change, choose }: Props) {
  const [modal, setModal] = useState<EditMode>()
  const patch = (p: Partial<Rig>) => change({ ...rig, ...p })
  const shown = localized(rig, t)
  return (
    <aside className="rail panel" aria-label={t('角色与控制', 'Personas and controls')}>
      <section>
        <div className="section-heading">
          <UsersRound />
          <h2>{t('角色库', 'Personas')}</h2>
          <IconButton label={t('创建角色', 'New persona')} onClick={() => setModal('create')}>
            <Plus />
          </IconButton>
        </div>
        <div className="characters">
          {rigs.map((r) => {
            const item = localized(r, t)
            return (
              <button key={r.id} aria-pressed={r.id === rig.id} onClick={() => choose(r)}>
                <Portrait look={r.look} />
                <span className="text-left flex-1 min-w-0">
                  <b className="truncate block">{item.name}</b>
                  <small className="block truncate">{item.tagline}</small>
                </span>
                {r.id === rig.id && <CheckCircle2 className="text-lime" />}
              </button>
            )
          })}
        </div>
        <div className="row mt-3 gap-2">
          <button className="secondary flex-1" onClick={() => setModal('edit')}>
            <Pencil />
            {t('编辑角色', 'Edit')}
          </button>
          <button
            className="secondary flex-1"
            onClick={() =>
              change({ ...rig, copyDepth: (rig.copyDepth ?? 0) + 1, id: crypto.randomUUID() })
            }
          >
            <Copy />
            {t('复制', 'Duplicate')}
          </button>
        </div>
      </section>
      <section>
        <div className="section-heading">
          <Layers3 />
          <h2>{t('模型控制', 'Avatar model')}</h2>
          <IconButton label={t('模型设置', 'Model setup')} onClick={() => setModal('model')}>
            <SlidersHorizontal />
          </IconButton>
        </div>
        <div className="stack">
          <button className="model-slot" onClick={() => setModal('model')}>
            <span className="truncate">
              {rig.avatarFormat === 'canvas_demo'
                ? shown.name + ' · ' + t('内置模型', 'Built-in')
                : rig.modelPath || (rig.avatarFormat === 'vrm' ? 'VRM' : 'Live2D')}
            </span>
            <ChevronDown />
          </button>
          <Range
            label={t('模型缩放', 'Scale')}
            min={60}
            max={150}
            suffix="%"
            value={rig.scale}
            set={(scale) => patch({ scale })}
          />
          <Switch
            label={t('待机动画', 'Idle motion')}
            value={rig.idle}
            set={(idle) => patch({ idle })}
          />
        </div>
      </section>
      <section>
        <div className="section-heading">
          <Mic2 />
          <h2>{t('语音控制', 'Voice controls')}</h2>
          <IconButton label={t('语音设置', 'Voice setup')} onClick={() => setModal('voice')}>
            <SlidersHorizontal />
          </IconButton>
        </div>
        <div className="stack">
          <Select
            label={t('合成引擎', 'TTS')}
            items={['edge-tts', 'openai-tts', 'baidu-tts', 'elevenlabs-compat']}
            value={rig.voiceId}
            set={(voiceId) => patch({ voiceId })}
          />
          <Range
            label={t('语速', 'Speed')}
            min={0.5}
            max={2}
            step={0.1}
            suffix="×"
            value={rig.speechRate}
            set={(speechRate) => patch({ speechRate })}
          />
          <Range
            label={t('VAD 灵敏度', 'VAD level')}
            min={0.1}
            max={0.9}
            step={0.1}
            value={rig.vadThreshold}
            set={(vadThreshold) => patch({ vadThreshold })}
          />
          <Switch
            label={t('语音打断', 'Interrupt on speech')}
            value={rig.interrupt}
            set={(interrupt) => patch({ interrupt })}
          />
        </div>
      </section>
      {modal && (
        <Editor mode={modal} rig={rig} t={t} change={change} close={() => setModal(undefined)} />
      )}
    </aside>
  )
}
