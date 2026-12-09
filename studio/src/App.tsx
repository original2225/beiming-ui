/**
 * 北冥 UI · 预览台
 *
 * 核心要证明两件事：
 *   1. core 的组件不绑风格 —— 同一份 Button/Input/Card，换 theme 就换外观
 *   2. theme-ink 里官网（暗）和云盘（浅）是同一个风格的两个明暗档
 *
 * 布局：上面一排是「同一组件 × 两种风格」，下面一排是「水墨风格 × 两档明暗」。
 */

import { useRef, useState } from 'react'
import { Plus, ArrowRight, Download, Trash2, Search } from 'lucide-react'
import {
  Button, Input, Field, Card, Badge,
  Select, Checkbox, Switch, RadioGroup, Slider,
  Alert, Spinner, Skeleton, Progress, Tooltip,
  FlipSurface,
  CopyChip, NoticeStack, SegmentRing, UnderlineTabs, CountUp, HoverLift, Stagger,
  Shimmer, TextScramble, Typewriter,
  MagneticButton, BorderBeam, Spotlight,
  Parallax, StickyHeader, RevealOnScroll, HoverMenu, IntroOverlay,
  Marquee, HorizontalScroll, MaskReveal, ScrollNarrative,
} from '@beiming-ui/core'
import type { FlipVariant, NoticeItem } from '@beiming-ui/core'
import type { ThemeDefinition } from '@beiming-ui/core'
import {
  ink, rice, InkStroke, Seal,
  MountainRange, PeakMark, CloudScroll, CloudPair, WaveLines,
  Bamboo, PlumBranch, MoonCrescent, FlyingBirds, WhaleMark,
  SealFrame, InkSplat, BrushStroke, CornerFlourish,
} from '@beiming-ui/theme-ink'
import { neutralLight, neutralDark } from '@beiming-ui/theme-neutral'

interface PaneDef {
  key: string
  title: string
  subtitle: string
  theme: ThemeDefinition
  note: string
  /** 是否展示水墨专属装饰 */
  inkOnly?: boolean
}

const STYLE_PANES: PaneDef[] = [
  {
    key: 'ink-dark',
    title: '墨',
    subtitle: 'theme-ink · 官网默认',
    theme: ink,
    note: '水墨 · 暗档 · 圆角 14 · 行楷标题',
    inkOnly: true,
  },
  {
    key: 'neutral-light',
    title: '素 · 亮',
    subtitle: 'theme-neutral',
    theme: neutralLight,
    note: '中性极简 · 圆角 10 · 全无衬线 · 零装饰',
  },
]

const INK_PANES: PaneDef[] = [
  {
    key: 'ink-dark-2',
    title: '墨',
    subtitle: '官网默认 · 暗',
    theme: ink,
    note: '首页大图需要暗底托住画面',
    inkOnly: true,
  },
  {
    key: 'ink-light',
    title: '纸',
    subtitle: '云盘默认 · 浅',
    theme: rice,
    note: '文件列表/表格/路径在浅底上更耐看',
    inkOnly: true,
  },
]

export default function App() {
  const [tab, setTab] = useState<'styles' | 'ink' | 'motion' | 'scroll'>('styles')
  const [showNeutralDark, setShowNeutralDark] = useState(false)

  const panes = tab === 'scroll'
    ? []
    : tab === 'styles'
      ? (showNeutralDark ? [...STYLE_PANES, { key: 'nd', title: '素 · 暗', subtitle: 'theme-neutral', theme: neutralDark, note: '中性 · 暗档 · 圆角 10' }] : STYLE_PANES)
      : INK_PANES

  return (
    <div className="min-h-full bg-[var(--bm-bg)] text-[var(--bm-text)]">
      <header className="sticky top-0 z-10 border-b border-[var(--bm-border)] bg-[var(--bm-bg)]/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-3 px-6 py-3">
          <div className="flex items-center gap-3">
            <Seal text="冥" size="md" />
            <div>
              <h1 className="text-base font-bold" style={{ fontFamily: 'var(--bm-font-display)' }}>北冥 UI · 预览台</h1>
              <p className="text-xs text-[var(--bm-text-muted)]">v0.2 · core 中性 + 多风格共存</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="flex border border-[var(--bm-border)] p-0.5" style={{ borderRadius: 'var(--bm-radius, 14px)' }}>
              <button
                onClick={() => setTab('styles')}
                className={`rounded px-2.5 py-1 transition-colors ${tab === 'styles' ? 'bg-[var(--bm-surface-hover)] font-medium' : 'text-[var(--bm-text-muted)]'}`}
              >
                风格对比
              </button>
              <button
                onClick={() => setTab('ink')}
                className={`rounded px-2.5 py-1 transition-colors ${tab === 'ink' ? 'bg-[var(--bm-surface-hover)] font-medium' : 'text-[var(--bm-text-muted)]'}`}
              >
                水墨两档
              </button>
              <button
                onClick={() => setTab('motion')}
                className={`rounded px-2.5 py-1 transition-colors ${tab === 'motion' ? 'bg-[var(--bm-surface-hover)] font-medium' : 'text-[var(--bm-text-muted)]'}`}
              >
                转场动效
              </button>
              <button
                onClick={() => setTab('scroll')}
                className={`rounded px-2.5 py-1 transition-colors ${tab === 'scroll' ? 'bg-[var(--bm-surface-hover)] font-medium' : 'text-[var(--bm-text-muted)]'}`}
              >
                滚动编排
              </button>
            </div>
            {tab === 'styles' && (
              <label className="flex cursor-pointer items-center gap-1.5 text-[var(--bm-text-secondary)]">
                <input type="checkbox" checked={showNeutralDark} onChange={(e) => setShowNeutralDark(e.target.checked)} className="accent-[var(--bm-accent)]" />
                中性暗档
              </label>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] px-6 py-8">
        {tab === 'motion' && <MotionGallery />}
        {tab === 'scroll' && <ScrollGallery />}
        <p className={`bm-spread mb-5 text-xs text-[var(--bm-text-muted)] ${tab === 'scroll' ? 'hidden' : ''}`}>
          {tab === 'styles'
            ? '同一批 core 组件，在两种风格下应当完全不同 —— 这就是「风格住在 theme 里，不在组件里」。'
            : '水墨风格的暗档给官网、浅档给云盘。组件、圆角、字体、墨痕印章完全一致，只有色值不同。'}
        </p>

        <div className={`bm-stagger grid gap-6 ${tab === 'scroll' ? 'hidden' : ''}`} style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
          {panes.map(({ key, ...rest }) => <ThemePane key={key} {...rest} />)}
        </div>

        <footer className={`mt-8 border-t border-[var(--bm-border)] pt-5 text-xs text-[var(--bm-text-muted)] ${tab === 'scroll' ? 'hidden' : ''}`}>
          core：{['Button', 'Input', 'Textarea', 'Field', 'Card', 'Badge', 'Select', 'Checkbox', 'Switch', 'RadioGroup', 'Slider', 'Alert', 'Spinner', 'Skeleton', 'Progress', 'Tooltip'].join(' / ')}
          {'　·　water墨专属：'}
          {['InkStroke', 'Seal', '+14 图案'].join(' / ')}
        </footer>
      </main>
    </div>
  )
}

function ThemePane({ title, subtitle, theme, note, inkOnly }: PaneDef) {
  const id = theme.name
  return (
    <section data-bm-theme={theme.name} className="overflow-hidden rounded-lg border border-[var(--bm-border)]">
      <div className="border-b border-[var(--bm-border)] bg-[var(--bm-surface)] px-4 py-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-sm font-bold" style={{ fontFamily: 'var(--bm-font-display)' }}>{title}</h2>
          <span className="text-[0.6875rem] text-[var(--bm-text-muted)]">{subtitle}</span>
        </div>
        {note && <p className="mt-0.5 text-[0.6875rem] text-[var(--bm-text-muted)]">{note}</p>}
      </div>

      <div className="space-y-4 bg-[var(--bm-bg)] p-4">
        <div>
          <Label>按钮</Label>
          <div className="flex flex-wrap gap-2">
            <Button size="sm">主要</Button>
            <Button variant="secondary" size="sm">次要</Button>
            <Button variant="ghost" size="sm">幽灵</Button>
            <Button variant="outline" size="sm">描边</Button>
            <Button variant="soft" size="sm">柔色</Button>
            <Button variant="ink" size="sm">墨底</Button>
            <Button variant="danger" size="sm">危险</Button>
            <Button variant="seal" size="sm">印章</Button>
            <Button variant="link" size="sm">文字</Button>
          </div>
          <p className="mt-1.5 text-[0.625rem] text-[var(--bm-text-muted)]">点任意按钮看水波涟漪</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Button size="sm" leftIcon={<Plus />}>新建</Button>
            <Button variant="secondary" size="sm" leftIcon={<Download />}>下载</Button>
            <Button variant="ghost" size="sm" rightIcon={<ArrowRight />}>继续</Button>
            <Button variant="secondary" size="sm" iconOnly aria-label="搜索"><Search /></Button>
            <Button variant="ghost" size="sm" iconOnly aria-label="删除"><Trash2 /></Button>
          </div>
        </div>

        <div>
          <Label>表单</Label>
          <div className="space-y-2.5">
            <Field label="用户名" hint="3-32 位" htmlFor={`n-${id}`}>
              <Input id={`n-${id}`} placeholder="huachan" />
            </Field>
            <Field label="密码" error="至少 10 位" htmlFor={`p-${id}`}>
              <Input id={`p-${id}`} type="password" placeholder="••••••••••" invalid />
            </Field>
          </div>
        </div>

        <div>
          <Label>表单控件</Label>
          <div className="space-y-2.5">
            <Select
              options={[
                { value: 'survival', label: '生存模式' },
                { value: 'creative', label: '创造模式' },
                { value: 'adventure', label: '冒险模式', disabled: true },
              ]}
              defaultValue="survival"
              aria-label="游戏模式"
            />
            <Slider defaultValue={62} showValue />
            <div className="flex flex-wrap items-center gap-3">
              <Checkbox defaultChecked label="记住我" />
              <Switch defaultChecked label="开启通知" />
            </div>
            <RadioGroup
              direction="horizontal"
              defaultValue="a"
              options={[
                { value: 'a', label: '正式服' },
                { value: 'b', label: '测试服' },
              ]}
            />
          </div>
        </div>

        <div>
          <Label>反馈</Label>
          <div className="space-y-2">
            <Alert tone="success" title="提交成功">你的入服申请已进入审核队列。</Alert>
            <Alert tone="warning" onClose={() => {}}>规则版本已更新，请重新确认。</Alert>
            <div className="flex items-center gap-3">
              <Spinner size="sm" />
              <Spinner />
              <Tooltip content="悬停显示提示">
                <Button variant="secondary" size="sm">悬浮我</Button>
              </Tooltip>
            </div>
            <div className="space-y-1.5">
              <Progress value={68} showLabel />
              <Progress indeterminate tone="accent" />
            </div>
            <div className="flex items-center gap-2">
              <Skeleton circle width="2rem" height="2rem" />
              <div className="flex-1 space-y-1.5">
                <Skeleton height="0.6rem" className="w-3/4" />
                <Skeleton height="0.6rem" className="w-1/2" />
              </div>
            </div>
          </div>
        </div>

        <div>
          <Label>卡片 / 徽章</Label>
          <Card interactive flourish={inkOnly ? 'corner' : 'none'} className="p-3">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-xs font-semibold">主服状态</span>
              <Badge tone="success" dot accent="wing">在线</Badge>
            </div>
            <p className="text-[0.6875rem] text-[var(--bm-text-muted)]">12 / 60 人 · 生存模式</p>
          </Card>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <Badge accent="seal">默认</Badge>
            <Badge tone="accent" accent="wing">主色</Badge>
            <Badge tone="warning" accent="seal">警告</Badge>
            <Badge tone="danger" dot>危险</Badge>
          </div>
        </div>

        {inkOnly && (
          <>
            <div>
              <Label>水墨装饰 · 仅 theme-ink 有</Label>
              <InkStroke className="bm-breath h-6" />
              <div className="mt-2 flex items-center gap-2">
                <Seal text="北" size="sm" />
                <Seal text="冥" size="sm" />
                <SealFrame className="h-7 w-7 text-[var(--bm-danger)]">印</SealFrame>
              </div>
            </div>

            <div>
              <Label>动效 · 呼吸 / 漂移 / 流光</Label>
              <div className="space-y-2">
                {/* 呼吸：印章慢慢起伏 */}
                <div className="flex items-center gap-3">
                  <Seal text="呼吸" size="sm" className="bm-breath" />
                  <span className="text-[0.625rem] text-[var(--bm-text-muted)]">bm-breath · 6s 循环</span>
                </div>
                {/* 漂移：图案在纸面上轻微移动 */}
                <div className="flex items-center gap-3">
                  <WhaleMark className="bm-drift h-6 w-12" />
                  <span className="text-[0.625rem] text-[var(--bm-text-muted)]">bm-drift · 14s 循环</span>
                </div>
                {/* 流光：一道光走过分隔线 */}
                <div className="relative h-0.5 w-full overflow-hidden rounded-full bg-[var(--bm-border)]">
                  <div className="bm-shimmer absolute inset-y-0 left-0 w-1/2 text-[var(--bm-accent)]" />
                </div>
                <p className="text-[0.625rem] text-[var(--bm-text-muted)]">bm-shimmer · 2.6s 循环</p>
                {/* 淡光：主按钮待办态 */}
                <Button size="sm" variant="soft" className="bm-glow">bm-glow · 待办提示</Button>
              </div>
            </div>

            <div>
              <Label>水墨图案</Label>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  ['远山', <MountainRange className="h-8 w-full" />],
                  ['单峰', <PeakMark className="h-8 w-full opacity-70" />],
                  ['祥云', <CloudScroll className="h-8 w-full opacity-80" />],
                  ['双云', <CloudPair className="h-8 w-full opacity-80" />],
                  ['水波', <WaveLines className="h-8 w-full opacity-80" />],
                  ['竹', <Bamboo className="h-8 w-full opacity-80" />],
                  ['梅', <PlumBranch className="h-8 w-full opacity-80" />],
                  ['残月', <MoonCrescent className="h-8 w-full opacity-85" />],
                  ['飞鸟', <FlyingBirds className="h-8 w-full opacity-80" />],
                  ['鲸', <WhaleMark className="h-8 w-full opacity-80" />],
                  ['墨点', <InkSplat className="h-8 w-full opacity-80" />],
                  ['笔触', <BrushStroke className="h-8 w-full opacity-70" />],
                ].map(([name, node], i) => (
                  <div key={i} className="flex flex-col items-center gap-0.5 rounded border border-[var(--bm-border)] bg-[var(--bm-surface-sunken)] px-1 py-1">
                    <div className="flex h-8 w-full items-center justify-center overflow-hidden">{node}</div>
                    <span className="text-[0.5625rem] text-[var(--bm-text-muted)]">{name}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {!inkOnly && (
          <div>
            <Label>这里没有墨痕、没有印章</Label>
            <p className="text-[0.6875rem] text-[var(--bm-text-muted)]">
              中性风格不提供装饰组件 —— 组件库不该强行给每个风格配一套水墨纹样。
            </p>
          </div>
        )}
      </div>
    </section>
  )
}

/* ── 转场动效预览 ───────────────────────────────────── */

const MOTION_DEFS: { variant: FlipVariant; title: string; desc: string }[] = [
  { variant: 'vertical', title: '上下翻 · 日历式', desc: '绕上边框转，注册页从后面翻上来盖住登录页 —— 官网登录卡用的这个' },
  { variant: 'book', title: '书的左右翻页', desc: '绕左边框（书脊）转，右缘抬起向左翻过去' },
  { variant: 'cover', title: '覆盖翻页', desc: '不转 3D，新页带着左缘投影从右侧压进来（视频转场常用）' },
  { variant: 'windmill', title: '风车式选择翻阅', desc: '两面反向对转 + 缩放淡出淡入，适合在多个面板间切' },
  { variant: 'curl', title: '仿真书页', desc: '绕右边框翻起，带卷曲高光与折痕阴影，最像真纸' },
]

function MotionGallery() {
  const [state, setState] = useState<Record<string, boolean>>({})
  return (
    <section className="mb-8">
      <h2 className="mb-1 text-sm font-bold" style={{ fontFamily: 'var(--bm-font-display)' }}>
        FlipSurface · 五种翻页 / 转场
      </h2>
      <p className="mb-5 text-xs text-[var(--bm-text-muted)]">
        同一个组件、五个变体。点「翻」看动效；点两面任意位置也能翻。结构走 core，颜色走 token，
        所以下面每张卡都能同时在水墨与中性皮肤下成立。
      </p>

      <div className="grid gap-6" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
        {MOTION_DEFS.map(({ variant, title, desc }) => {
          const flipped = !!state[variant]
          return (
            <div key={variant} className="overflow-hidden border border-[var(--bm-border)]"
                 style={{ borderRadius: 'var(--bm-radius, 14px)' }}>
              <div className="flex items-center justify-between gap-2 border-b border-[var(--bm-border)] bg-[var(--bm-surface)] px-3 py-2">
                <h3 className="text-xs font-bold">{title}</h3>
                <button
                  type="button"
                  onClick={() => setState((s) => ({ ...s, [variant]: !s[variant] }))}
                  className="shrink-0 border border-[var(--bm-border)] px-2 py-0.5 text-[0.6875rem] transition-colors hover:bg-[var(--bm-surface-hover)]"
                  style={{ borderRadius: 'var(--bm-radius-sm, 10px)' }}
                >
                  {flipped ? '翻回' : '翻'}
                </button>
              </div>

              {/* 舞台：给足内边距，纸翻到卡片外面时才看得见 */}
              <div className="bg-[var(--bm-bg)] px-4 py-6">
                <FlipSurface
                  variant={variant}
                  flipped={flipped}
                  height={200}
                  front={
                    <button
                      type="button"
                      onClick={() => setState((s) => ({ ...s, [variant]: true }))}
                      className="flex size-full flex-col items-center justify-center gap-1.5 p-4 text-center"
                    >
                      <span className="text-xs font-semibold">正面 · 登录</span>
                      <span className="text-[0.6875rem] text-[var(--bm-text-muted)]">点我翻过去 →</span>
                    </button>
                  }
                  back={
                    <button
                      type="button"
                      onClick={() => setState((s) => ({ ...s, [variant]: false }))}
                      className="flex size-full flex-col items-center justify-center gap-1.5 p-4 text-center"
                    >
                      <span className="text-xs font-semibold">背面 · 注册</span>
                      <span className="text-[0.6875rem] text-[var(--bm-text-muted)]">← 点我翻回来</span>
                    </button>
                  }
                />
              </div>

              <p className="border-t border-[var(--bm-border)] px-3 py-2 text-[0.6875rem] leading-relaxed text-[var(--bm-text-muted)]">
                {desc}
              </p>
            </div>
          )
        })}
      </div>

      <p className="mt-4 text-[0.6875rem] leading-relaxed text-[var(--bm-text-muted)]">
        实现要点：全部用 CSS transition 驱动 transform（不用 keyframes），
        切状态那一帧不碰布局属性，所以不会出现「两页一起塌回文档流」；
        绕边转 180° 后必须补同轴向位移把纸拉回原位（绕上边框 → <code>rotateX(-180deg) translateY(-100%)</code>，
        绕左边框 → <code>rotateY(-180deg) translateX(-100%)</code>，绕右边框 → <code>translateX(100%)</code>；符号与直觉相反，别照字面推），且位移要写在 rotate 之后。
      </p>

      <MicroGallery />
    </section>
  )
}

/* ── 微交互三件套 ──────────────────────────────────────
 * 从「36 个 UI 动效」里挑出来、官网天天看得见的三个。
 * 三段都用同一根 --bm-ease-spring、两个时长，不再各自发明曲线。 */

const NOTICE_POOL: NoticeItem[] = [
  { id: 'n1', title: '入服申请已通过', description: '你的白名单已生效，可以进主服了。', tone: 'success' },
  { id: 'n2', title: '规则版本更新到 v2.3', description: '请在 24 小时内重新确认。', tone: 'warning' },
  { id: 'n3', title: '主服在线人数超过 40', description: '当前 43 / 60，生存模式。', tone: 'info' },
  { id: 'n4', title: '你的举报已处理', description: '对方已被禁言 30 分钟。', tone: 'success' },
]

function MicroGallery() {
  const [tick, setTick] = useState(0)
  const [notes, setNotes] = useState<NoticeItem[]>([NOTICE_POOL[0]])
  const [pct, setPct] = useState(42)
  const [navTab, setNavTab] = useState('guides')
  const [countKey, setCountKey] = useState(0)
  const [staggerKey, setStaggerKey] = useState(0)
  const [scrambleKey, setScrambleKey] = useState(0)
  // key 必须单调递增：拿 n.length 当 id 会跟已有 id 撞，React 撞 key 会把旧节点也留在 DOM 里
  const seq = useRef(1)

  return (
    <div className="mt-8 grid gap-6" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
      {/* CopyChip */}
      <div className="border border-[var(--bm-border)]" style={{ borderRadius: 'var(--bm-radius, 14px)' }}>
        <div className="border-b border-[var(--bm-border)] bg-[var(--bm-surface)] px-3 py-2">
          <h3 className="text-xs font-bold">CopyChip · 复制完成</h3>
        </div>
        <div className="space-y-3 bg-[var(--bm-bg)] p-4">
          <p className="text-[0.6875rem] leading-relaxed text-[var(--bm-text-muted)]">
            点一下真复制。图标从叠框描成勾，标签上下换成「已复制」——两行字叠在同一个格子里，
            换字时按钮宽度纹丝不动。
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <CopyChip text="mc.beiming.games" label="复制服务器地址" />
            <CopyChip text="https://api.beiming.games/v1" copiedLabel="已复制链接" />
          </div>
          <p className="text-[0.625rem] text-[var(--bm-text-muted)]">
            当前值：{pct}% —「已复制」保持 1.6s 后自己回去
          </p>
        </div>
      </div>

      {/* NoticeStack */}
      <div className="border border-[var(--bm-border)]" style={{ borderRadius: 'var(--bm-radius, 14px)' }}>
        <div className="flex items-center justify-between gap-2 border-b border-[var(--bm-border)] bg-[var(--bm-surface)] px-3 py-2">
          <h3 className="text-xs font-bold">NoticeStack · 通知堆叠</h3>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setNotes((n) => {
                const i = seq.current++
                return [...n, { ...NOTICE_POOL[i % NOTICE_POOL.length], id: `u${i}` }]
              })}
              className="border border-[var(--bm-border)] px-2 py-0.5 text-[0.6875rem] hover:bg-[var(--bm-surface-hover)]"
              style={{ borderRadius: 'var(--bm-radius-sm, 10px)' }}
            >
              推一条
            </button>
            <button
              type="button"
              onClick={() => setNotes([])}
              className="border border-[var(--bm-border)] px-2 py-0.5 text-[0.6875rem] hover:bg-[var(--bm-surface-hover)]"
              style={{ borderRadius: 'var(--bm-radius-sm, 10px)' }}
            >
              清空
            </button>
          </div>
        </div>
        <div className="bg-[var(--bm-bg)] p-4">
          {notes.length === 0 ? (
            <p className="py-6 text-center text-[0.6875rem] text-[var(--bm-text-muted)]">推一条看看 —— 新的压在上面，旧的缩小让位</p>
          ) : (
            <NoticeStack items={notes} onDismiss={(id) => setNotes((n) => n.filter((x) => x.id !== id))} />
          )}
        </div>
      </div>

      {/* SegmentRing */}
      <div className="border border-[var(--bm-border)]" style={{ borderRadius: 'var(--bm-radius, 14px)' }}>
        <div className="border-b border-[var(--bm-border)] bg-[var(--bm-surface)] px-3 py-2">
          <h3 className="text-xs font-bold">SegmentRing · 分段圆环</h3>
        </div>
        <div className="space-y-3 bg-[var(--bm-bg)] p-4">
          <div className="flex items-center gap-4">
            <SegmentRing value={pct} showLabel />
            <SegmentRing value={pct} segments={12} size={44} thickness={3} tone="success" />
            <SegmentRing value={pct} segments={36} size={44} thickness={3} gap={0.5} tone="warning" />
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={pct}
            onChange={(e) => setPct(Number(e.target.value))}
            onMouseUp={() => setTick((t) => t + 1)}
            aria-label="圆环进度"
            className="w-full accent-[var(--bm-accent)]"
          />
          <p className="text-[0.625rem] text-[var(--bm-text-muted)]">
            拖动看逐段点亮：每段比前一段晚 14ms，扫过去而不是一起亮。{tick > 0 ? `已调 ${tick} 次` : ''}
          </p>
        </div>
      </div>

      {/* UnderlineTabs */}
      <div className="border border-[var(--bm-border)]" style={{ borderRadius: 'var(--bm-radius, 14px)' }}>
        <div className="border-b border-[var(--bm-border)] bg-[var(--bm-surface)] px-3 py-2">
          <h3 className="text-xs font-bold">UnderlineTabs · 弹性下划线</h3>
        </div>
        <div className="space-y-3 bg-[var(--bm-bg)] p-4">
          <p className="text-[0.6875rem] leading-relaxed text-[var(--bm-text-muted)]">
            位移用快曲线、宽度慢半拍：跨距大时线先被拉长再收拢，眼睛一路跟得住。
            下划线比文字左右各宽 10px —— 等宽的话位移太小，弹性看不出来。
          </p>
          <UnderlineTabs
            tabs={[
              { key: 'home', label: '首页' },
              { key: 'guides', label: '指南' },
              { key: 'community', label: '社区' },
              { key: 'drive', label: '云盘' },
              { key: 'status', label: '状态' },
            ]}
            value={navTab}
            onChange={setNavTab}
          />
          <p className="text-[0.625rem] text-[var(--bm-text-muted)]">
            当前：{navTab} — 来回点，重点看跨两三个标签时线被拉长的那一下
          </p>
        </div>
      </div>

      {/* CountUp */}
      <div className="border border-[var(--bm-border)]" style={{ borderRadius: 'var(--bm-radius, 14px)' }}>
        <div className="border-b border-[var(--bm-border)] bg-[var(--bm-surface)] px-3 py-2">
          <h3 className="text-xs font-bold">CountUp · 数字递增</h3>
        </div>
        <div className="space-y-3 bg-[var(--bm-bg)] p-4">
          <p className="text-[0.6875rem] leading-relaxed text-[var(--bm-text-muted)]">
            进视口才开始滚，不是一加载就跳完。时长给 1500ms —— 这是动画不是过渡，
            用 428ms 会像闪一下。
          </p>
          <div className="grid grid-cols-3 gap-3 text-center" key={countKey}>
            <div>
              <div className="text-xl font-bold tabular-nums">
                <CountUp to={10428} />
              </div>
              <div className="text-[0.625rem] text-[var(--bm-text-muted)]">累计用户</div>
            </div>
            <div>
              <div className="text-xl font-bold tabular-nums">
                <CountUp to={99.2} decimals={1} suffix="%" />
              </div>
              <div className="text-[0.625rem] text-[var(--bm-text-muted)]">可用性</div>
            </div>
            <div>
              <div className="text-xl font-bold tabular-nums">
                <CountUp to={86} suffix="ms" />
              </div>
              <div className="text-[0.625rem] text-[var(--bm-text-muted)]">平均响应</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCountKey((k) => k + 1)}
            className="border border-[var(--bm-border)] px-3 py-1 text-[0.6875rem]"
            style={{ borderRadius: 'var(--bm-radius-sm, 8px)' }}
          >
            重播
          </button>
        </div>
      </div>

      {/* HoverLift */}
      <div className="border border-[var(--bm-border)]" style={{ borderRadius: 'var(--bm-radius, 14px)' }}>
        <div className="border-b border-[var(--bm-border)] bg-[var(--bm-surface)] px-3 py-2">
          <h3 className="text-xs font-bold">HoverLift · 悬停上浮</h3>
        </div>
        <div className="space-y-3 bg-[var(--bm-bg)] p-4">
          <p className="text-[0.6875rem] leading-relaxed text-[var(--bm-text-muted)]">
            上浮 4px + 阴影加深。位移再多就像在抖。触屏没有 hover，
            用媒体查询降级，别用 JS 猜设备。
          </p>
          <div className="grid grid-cols-3 gap-3">
            {['指南 · 37 篇', '社区 · 今日 12 帖', '云盘 · 已同步'].map((t) => (
              <HoverLift key={t} lift={4}>
                <div
                  className="border border-[var(--bm-border)] bg-[var(--bm-surface)] p-3 text-[0.6875rem]"
                  style={{ borderRadius: 'var(--bm-radius-sm, 8px)' }}
                >
                  {t}
                </div>
              </HoverLift>
            ))}
          </div>
        </div>
      </div>

      {/* Stagger */}
      <div className="border border-[var(--bm-border)]" style={{ borderRadius: 'var(--bm-radius, 14px)' }}>
        <div className="border-b border-[var(--bm-border)] bg-[var(--bm-surface)] px-3 py-2">
          <h3 className="text-xs font-bold">Stagger · 错峰进入</h3>
        </div>
        <div className="space-y-3 bg-[var(--bm-bg)] p-4">
          <p className="text-[0.6875rem] leading-relaxed text-[var(--bm-text-muted)]">
            每条比上一条晚 80ms。间隔是写进子元素 transitionDelay 的，
            所以子元素是什么组件都行，不用套 cloneElement。
          </p>
          <Stagger key={staggerKey} step={80} className="grid grid-cols-3 gap-2">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="border border-[var(--bm-border)] bg-[var(--bm-surface)] px-2 py-3 text-center text-[0.625rem] tabular-nums"
                style={{ borderRadius: 'var(--bm-radius-sm, 8px)' }}
              >
                {n}
              </div>
            ))}
          </Stagger>
          <button
            type="button"
            onClick={() => setStaggerKey((k) => k + 1)}
            className="border border-[var(--bm-border)] px-3 py-1 text-[0.6875rem]"
            style={{ borderRadius: 'var(--bm-radius-sm, 8px)' }}
          >
            重播
          </button>
        </div>
      </div>

      {/* Shimmer */}
      <div className="border border-[var(--bm-border)]" style={{ borderRadius: 'var(--bm-radius, 14px)' }}>
        <div className="border-b border-[var(--bm-border)] bg-[var(--bm-surface)] px-3 py-2">
          <h3 className="text-xs font-bold">Shimmer · 骨架屏</h3>
        </div>
        <div className="space-y-3 bg-[var(--bm-bg)] p-4">
          <p className="text-[0.6875rem] leading-relaxed text-[var(--bm-text-muted)]">
            高光用伪元素的 transform 扫，不碰 background-position。
            颜色走 --bm-shimmer-base / --bm-shimmer-hi，两套皮肤各自给值。
          </p>
          <div className="flex items-center gap-3">
            <Shimmer width={40} height={40} radius="50%" />
            <div className="flex-1 space-y-2">
              <Shimmer width="55%" height={12} />
              <Shimmer width="88%" height={10} />
              <Shimmer width="72%" height={10} />
            </div>
          </div>
        </div>
      </div>

      {/* TextScramble */}
      <div className="border border-[var(--bm-border)]" style={{ borderRadius: 'var(--bm-radius, 14px)' }}>
        <div className="border-b border-[var(--bm-border)] bg-[var(--bm-surface)] px-3 py-2">
          <h3 className="text-xs font-bold">TextScramble · 文字解码</h3>
        </div>
        <div className="space-y-3 bg-[var(--bm-bg)] p-4">
          <p className="text-[0.6875rem] leading-relaxed text-[var(--bm-text-muted)]">
            定格顺序固定左到右（按索引均分时长），随机的只是还没轮到的位显示哪个字。
            所以它读起来是「一个个解开」，不是全屏乱闪。
          </p>
          <div key={scrambleKey} className="space-y-2">
            <div className="text-lg font-bold tracking-[0.12em] tabular-nums">
              <TextScramble text="LUMEN · AI NOTES" />
            </div>
            <div className="text-sm">
              <TextScramble text="让灵感自然生长" duration={1100} />
            </div>
          </div>
          <button
            type="button"
            onClick={() => setScrambleKey((k) => k + 1)}
            className="border border-[var(--bm-border)] px-3 py-1 text-[0.6875rem]"
            style={{ borderRadius: 'var(--bm-radius-sm, 8px)' }}
          >
            重播
          </button>
        </div>
      </div>

      {/* Typewriter */}
      <div className="border border-[var(--bm-border)]" style={{ borderRadius: 'var(--bm-radius, 14px)' }}>
        <div className="border-b border-[var(--bm-border)] bg-[var(--bm-surface)] px-3 py-2">
          <h3 className="text-xs font-bold">Typewriter · 打字机</h3>
        </div>
        <div className="space-y-3 bg-[var(--bm-bg)] p-4">
          <p className="text-[0.6875rem] leading-relaxed text-[var(--bm-text-muted)]">
            一个字符接一个出现，打完停 1.6 秒再删掉打下一句。光标是 steps(2) 硬切闪，
            不是淡入淡出。只给 hero 那句话用，正文别用。
          </p>
          <div className="text-base font-bold">
            <Typewriter
              lines={['把灵感，写成一页。', '一句话生成整篇草稿。', '手机电脑，随时接上。']}
              speed={70}
            />
          </div>
        </div>
      </div>

      {/* MagneticButton */}
      <div className="border border-[var(--bm-border)]" style={{ borderRadius: 'var(--bm-radius, 14px)' }}>
        <div className="border-b border-[var(--bm-border)] bg-[var(--bm-surface)] px-3 py-2">
          <h3 className="text-xs font-bold">MagneticButton · 磁性按钮</h3>
        </div>
        <div className="space-y-3 bg-[var(--bm-bg)] p-4">
          <p className="text-[0.6875rem] leading-relaxed text-[var(--bm-text-muted)]">
            指针靠近时按钮被吸过去，位移＝到中心的距离 × 0.32。跟手时不挂 transition，
            只有归零那一下才补 428ms 弹簧，否则松手会硬弹回去。移动端不启用。
          </p>
          <div className="flex justify-center py-3">
            <MagneticButton
              className="bg-[var(--bm-text)] px-5 py-2 text-xs font-bold text-[var(--bm-bg)]"
              style={{ borderRadius: 'var(--bm-radius-sm, 8px)' }}
            >
              开始使用 →
            </MagneticButton>
          </div>
        </div>
      </div>

      {/* BorderBeam */}
      <div className="border border-[var(--bm-border)]" style={{ borderRadius: 'var(--bm-radius, 14px)' }}>
        <div className="border-b border-[var(--bm-border)] bg-[var(--bm-surface)] px-3 py-2">
          <h3 className="text-xs font-bold">BorderBeam · 边缘流光</h3>
        </div>
        <div className="space-y-3 bg-[var(--bm-bg)] p-4">
          <p className="text-[0.6875rem] leading-relaxed text-[var(--bm-text-muted)]">
            conic-gradient 加 mask 抠出 1px 边，内容完全不用躲。角度靠 @property 注册才能转 ——
            keyframes 里改普通变量是不动的。
          </p>
          <BorderBeam
            className="bg-[var(--bm-surface)] p-4"
            style={{ borderRadius: 'var(--bm-radius, 14px)' }}
          >
            <p className="text-xs font-bold">Pro 工作区</p>
            <p className="mt-1 text-[0.6875rem] text-[var(--bm-text-muted)]">
              高光沿边框走一圈，4.2 秒。强调「这个卡是可点的 / 有新东西」。
            </p>
          </BorderBeam>
        </div>
      </div>

      {/* Spotlight */}
      <div className="border border-[var(--bm-border)]" style={{ borderRadius: 'var(--bm-radius, 14px)' }}>
        <div className="border-b border-[var(--bm-border)] bg-[var(--bm-surface)] px-3 py-2">
          <h3 className="text-xs font-bold">Spotlight · 鼠标聚光灯</h3>
        </div>
        <div className="space-y-3 bg-[var(--bm-bg)] p-4">
          <p className="text-[0.6875rem] leading-relaxed text-[var(--bm-text-muted)]">
            光斑位置写进 CSS 变量，::before 的 radial-gradient 读它。每帧只改两个变量，
            不重写整条渐变。演示用暗底，亮色皮肤要给 --bm-spot-color。
          </p>
          <Spotlight
            className="bg-[#111] p-6 text-white"
            style={{ borderRadius: 'var(--bm-radius, 14px)' }}
          >
            <p className="text-sm font-bold">把鼠标移进来</p>
            <p className="mt-1 text-[0.6875rem] opacity-60">
              只有指针附近是亮的，其余压暗 —— 用来把注意力按在「现在这一块」。
            </p>
          </Spotlight>
        </div>
      </div>
    </div>
  )
}

function Label({ children }: { children: React.ReactNode }) {
  return <p className="mb-2 text-[0.6875rem] uppercase tracking-wider text-[var(--bm-text-muted)]">{children}</p>
}

/* ── 滚动编排九种 ──────────────────────────────────────
 * 跟 MicroGallery 的关系：那边是元件自己的反馈，这边是页面级编排。
 * 吸顶在框内滚（sticky 相对最近的滚动祖先），其余往下滚页面就能看见。 */

function ScrollPanel({ title, desc, children }: { title: string; desc: string; children: React.ReactNode }) {
  return (
    <div className="border border-[var(--bm-border)]" style={{ borderRadius: 'var(--bm-radius, 14px)' }}>
      <div className="border-b border-[var(--bm-border)] bg-[var(--bm-surface)] px-3 py-2">
        <h3 className="text-xs font-bold">{title}</h3>
      </div>
      <div className="space-y-3 bg-[var(--bm-bg)] p-4">
        <p className="text-[0.6875rem] leading-relaxed text-[var(--bm-text-muted)]">{desc}</p>
        {children}
      </div>
    </div>
  )
}

const REVEAL_ITEMS: [string, string][] = [
  ['白名单申请', '提交后 24 小时内人工审核，通过会私信通知。'],
  ['规则版本 v2.3', '新增联机礼仪章节，请在 24 小时内重新确认。'],
  ['主服负载', '当前 43 / 60，生存模式，TPS 稳定 19.9。'],
]

const HSCROLL_CARDS = ['指南 · 首页', '指南 · 灵溪', '社区 · Probe Board', '云盘 · 归档', '日历 · 节气', '状态 · 主服']

function ScrollGallery() {
  const [introOn, setIntroOn] = useState(false)
  const [introKey, setIntroKey] = useState(0)

  const playIntro = () => {
    setIntroOn(true)
    setIntroKey((k) => k + 1)
  }

  return (
    <section className="space-y-12">
      <div>
        <h2 className="text-lg font-bold" style={{ fontFamily: 'var(--bm-font-display)' }}>
          滚动编排 · 9 种页面级动效
        </h2>
        <p className="mt-1 max-w-3xl text-xs leading-relaxed text-[var(--bm-text-muted)]">
          跟「转场动效」那批微交互不是一回事：那边是单个元件的反馈，这边管整页怎么滚、导航怎么粘、内容怎么进出场。
          运动参数还是同一根弹簧曲线 + 200ms / 428ms，没有新造曲线。整页往下滚才能看全。
        </p>
      </div>

      <div className="grid gap-6" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))' }}>
        <ScrollPanel
          title="HoverMenu · 悬停菜单"
          desc="悬停、键盘 focus、点击三种都能开；Esc 或点外部关闭。面板用 visibility 兜住「收起后还能被点到」。"
        >
          <HoverMenu
            label="服务器"
            triggerClassName="inline-flex items-center gap-1 border border-[var(--bm-border)] px-3 py-1.5 text-xs hover:bg-[var(--bm-surface-hover)] rounded-[var(--bm-radius-sm,10px)]"
            items={[
              { key: 's1', label: '主服', description: 'mc.beiming.games · 生存模式' },
              { key: 's2', label: '创造服', description: 'build.beiming.games · 仅白名单' },
              { key: 's3', label: '联机大厅', description: 'hub.beiming.games · 公开' },
            ]}
          />
        </ScrollPanel>

        <ScrollPanel
          title="Marquee · 跑马灯"
          desc="内容复制两份首尾相接，整条轨道平移 -50% 后无缝回头；悬停暂停，两侧渐隐。常驻循环慎用，只在公告条/logo 墙用。"
        >
          <Marquee duration={22} gap={28}>
            {['白名单开放中', '主服 43 / 60', '规则 v2.3 已生效', '新手指南 36 篇'].map((text) => (
              <span key={text} className="whitespace-nowrap text-xs text-[var(--bm-text-secondary)]">
                ◆ {text}
              </span>
            ))}
          </Marquee>
        </ScrollPanel>
      </div>

      <ScrollPanel
        title="StickyHeader · 吸顶导航"
        desc="滚过阈值变矮（is-condensed），向下滚收起、向上滚立刻回来。下面这个框自己滚，导航钉在框顶 —— 真实页面里它钉在视口顶，top 可以避开宿主顶栏。"
      >
        <div
          className="h-[360px] overflow-y-auto border border-[var(--bm-border)]"
          style={{ borderRadius: 'var(--bm-radius-sm, 10px)' }}
        >
          <StickyHeader hideOnScrollDown={false}>
            <div className="flex w-full items-center justify-between px-4 text-xs">
              <span className="font-bold">北冥</span>
              <span className="text-[var(--bm-text-muted)]">指南 · 社区 · 云盘</span>
            </div>
          </StickyHeader>
          <div className="space-y-2 p-4">
            {Array.from({ length: 14 }).map((_, i) => (
              <p key={i} className="text-[0.6875rem] text-[var(--bm-text-secondary)]">
                第 {i + 1} 行 —— 往下滚，看导航是不是一直贴在这块框的顶上。
              </p>
            ))}
          </div>
        </div>
      </ScrollPanel>

      <div>
        <h3 className="text-sm font-bold">RevealOnScroll · 滚动渐现</h3>
        <p className="mb-4 mt-1 max-w-3xl text-[0.6875rem] leading-relaxed text-[var(--bm-text-muted)]">
          进视口才淡入上移，delay 递增就有瀑布感。位移只给 16px —— 弹簧曲线在 16px 上只过冲 1px，给到 40px 就会晃。
        </p>
        <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
          {REVEAL_ITEMS.map(([title, desc], i) => (
            <RevealOnScroll key={title} delay={i * 90}>
              <div
                className="border border-[var(--bm-border)] bg-[var(--bm-surface)] p-4"
                style={{ borderRadius: 'var(--bm-radius, 14px)' }}
              >
                <p className="text-xs font-medium">{title}</p>
                <p className="mt-1 text-[0.6875rem] leading-relaxed text-[var(--bm-text-muted)]">{desc}</p>
              </div>
            </RevealOnScroll>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-bold">Parallax · 视差</h3>
        <p className="mb-4 mt-1 max-w-3xl text-[0.6875rem] leading-relaxed text-[var(--bm-text-muted)]">
          里层随滚动在纵向平移（这里 10% → -10%）。实现交给 CSS 的 animation-timeline: view()，合成线程自己跑，不写 scroll 监听；浏览器不支持时就是静止画面。
        </p>
        <div
          className="h-[300px] overflow-hidden border border-[var(--bm-border)]"
          style={{ borderRadius: 'var(--bm-radius, 14px)' }}
        >
          <Parallax from={10} to={-10}>
            <div
              className="flex h-[420px] w-full items-center justify-center"
              style={{
                background:
                  'linear-gradient(160deg, var(--bm-surface-hover) 0%, var(--bm-bg) 52%, var(--bm-surface) 100%)',
              }}
            >
              <span className="text-xs text-[var(--bm-text-muted)]">图层随滚动缓慢错位</span>
            </div>
          </Parallax>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-bold">MaskReveal · 遮罩展开</h3>
        <p className="mb-4 mt-1 max-w-3xl text-[0.6875rem] leading-relaxed text-[var(--bm-text-muted)]">
          clip-path 从某条边把内容「擦」出来。比 opacity 有方向感，比整块位移便宜。左 / 右 / 上 / 下 / 圆形五种。
        </p>
        <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
          {(['left', 'right', 'top', 'bottom', 'circle'] as const).map((from, i) => (
            <MaskReveal key={from} from={from} delay={i * 120}>
              <div
                className="flex h-24 items-center justify-center border border-[var(--bm-border)] bg-[var(--bm-surface)] text-[0.6875rem] text-[var(--bm-text-muted)]"
                style={{ borderRadius: 'var(--bm-radius-sm, 10px)' }}
              >
                from = {from}
              </div>
            </MaskReveal>
          ))}
        </div>
      </div>

      <ScrollPanel
        title="IntroOverlay · 开场揭开"
        desc="首屏盖一层，到时间把盖子往上收走（clip-path 竖切）。真实站点只在首访放一次，别每次进站都等。"
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={playIntro}
            className="border border-[var(--bm-border)] px-3 py-1.5 text-xs hover:bg-[var(--bm-surface-hover)]"
            style={{ borderRadius: 'var(--bm-radius-sm, 10px)' }}
          >
            播一次开场
          </button>
          <span className="text-[0.625rem] text-[var(--bm-text-muted)]">hold 900ms，然后整块往上收</span>
        </div>
        {introOn && (
          <IntroOverlay
            key={introKey}
            hold={900}
            onDone={() => window.setTimeout(() => setIntroOn(false), 720)}
          >
            <div className="text-center">
              <p className="text-2xl font-bold" style={{ fontFamily: 'var(--bm-font-display)' }}>
                北冥
              </p>
              <p className="mt-1 text-[0.6875rem] text-[var(--bm-text-muted)]">山水之间，自有江湖</p>
            </div>
          </IntroOverlay>
        )}
      </ScrollPanel>

      <div>
        <h3 className="text-sm font-bold">HorizontalScroll · 横向滚动</h3>
        <p className="mb-4 mt-1 max-w-3xl text-[0.6875rem] leading-relaxed text-[var(--bm-text-muted)]">
          外层高度 = 一屏 + 轨道溢出宽度，内层 sticky 钉住，滚动进度映射成 translateX。不接管滚轮 —— 用户照常往下滚，卡片横向走。
        </p>
        <HorizontalScroll>
          {HSCROLL_CARDS.map((title) => (
            <div
              key={title}
              className="flex h-56 w-[300px] shrink-0 items-end border border-[var(--bm-border)] bg-[var(--bm-surface)] p-4"
              style={{ borderRadius: 'var(--bm-radius, 14px)' }}
            >
              <p className="text-xs font-medium">{title}</p>
            </div>
          ))}
        </HorizontalScroll>
      </div>

      <div>
        <h3 className="text-sm font-bold">ScrollNarrative · 滚动叙事</h3>
        <p className="mb-4 mt-1 max-w-3xl text-[0.6875rem] leading-relaxed text-[var(--bm-text-muted)]">
          每步自己 sticky 一屏、叠着往上推，过去的步骤压暗后退一档。适合「一段一段讲」的长页，不适合信息型列表。
        </p>
        <ScrollNarrative
          steps={[
            <div key="a" className="text-center">
              <p className="text-[0.625rem] uppercase tracking-[0.3em] text-[var(--bm-text-muted)]">一</p>
              <p className="mt-2 text-lg font-bold" style={{ fontFamily: 'var(--bm-font-display)' }}>
                山水之间
              </p>
              <p className="mt-2 text-xs text-[var(--bm-text-secondary)]">滚一下，进第二步。</p>
            </div>,
            <div key="b" className="text-center">
              <p className="text-[0.625rem] uppercase tracking-[0.3em] text-[var(--bm-text-muted)]">二</p>
              <p className="mt-2 text-lg font-bold" style={{ fontFamily: 'var(--bm-font-display)' }}>
                自有江湖
              </p>
              <p className="mt-2 text-xs text-[var(--bm-text-secondary)]">上一步已经压暗退后。</p>
            </div>,
            <div key="c" className="text-center">
              <p className="text-[0.625rem] uppercase tracking-[0.3em] text-[var(--bm-text-muted)]">三</p>
              <p className="mt-2 text-lg font-bold" style={{ fontFamily: 'var(--bm-font-display)' }}>
                落笔成卷
              </p>
              <p className="mt-2 text-xs text-[var(--bm-text-secondary)]">滑到底，这一段停住。</p>
            </div>,
          ]}
        />
      </div>

      <p className="text-[0.6875rem] leading-relaxed text-[var(--bm-text-muted)]">
        全部组件一律尊重 prefers-reduced-motion：渐现、遮罩、叙事直接到终态，视差和跑马灯停住，开场遮罩不出现 —— 信息一点不少。
      </p>
    </section>
  )
}