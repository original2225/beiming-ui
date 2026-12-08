/**
 * 北冥 UI · 微交互组件
 *
 * CopyChip / NoticeStack / SegmentRing
 *
 * 这三个是从「36 个 UI 动效」里挑出来、官网真的天天看得见的那几个
 * （取舍理由见官网 .local-docs/ui-motion-36-reference.md）。
 *
 * 三条统一口径，后面加任何微交互都照这个来：
 *   1. 全库只有一根弹簧曲线 `--bm-ease-spring`（cubic-bezier(.34,1.56,.64,1)），
 *      只有两个时长：`--bm-dur-fast` 200ms（状态切换）、`--bm-dur-beat` 428ms（入场/展开）。
 *      多一根曲线、多一个时长，整站就开始各动各的。
 *   2. 0.56 的超调在 20px 的图标上非常扎眼 —— 图标类幅度压到 1.06 以内，卡片类才到 1.08。
 *   3. 一律尊重 prefers-reduced-motion：直接到终态，不做补间，信息一点不少。
 *
 * 零色值：颜色只从 --bm-* 槽位取，所以水墨和中性两套皮肤下都成立。
 */

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'

import type { AlertTone } from './Feedback'

const EASE = 'var(--bm-ease-spring, cubic-bezier(0.34, 1.56, 0.64, 1))'
const DUR_FAST = 'var(--bm-dur-fast, 200ms)'
const DUR_BEAT = 'var(--bm-dur-beat, 428ms)'

/* ─────────────── CopyChip ───────────────
 * 复制 → 勾 + 文字上下换成「已复制」，宽度不变。
 * 宽度不变这条是重点：按钮在列表里一抖动，整行都会跟着挪。 */

export interface CopyChipProps {
  /** 写进剪贴板的内容 */
  text: string
  label?: string
  copiedLabel?: string
  /** 成功态保持多久再回到常态（ms） */
  hold?: number
  /** 复制失败时的提示文案，不给则不显示 */
  failedLabel?: string
  onCopied?: (text: string) => void
  onError?: () => void
  className?: string
}

type CopyState = 'idle' | 'copied' | 'failed'

export function CopyChip({
  text,
  label = '复制',
  copiedLabel = '已复制',
  failedLabel = '复制失败',
  hold = 1600,
  onCopied,
  onError,
  className = '',
}: CopyChipProps) {
  const [state, setState] = useState<CopyState>('idle')
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const run = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
      } else {
        // 非安全上下文（内网 http）没有 clipboard API，退回到老办法
        const ta = document.createElement('textarea')
        ta.value = text
        ta.setAttribute('readonly', '')
        ta.style.position = 'fixed'
        ta.style.opacity = '0'
        document.body.appendChild(ta)
        ta.select()
        const ok = document.execCommand('copy')
        document.body.removeChild(ta)
        if (!ok) throw new Error('execCommand failed')
      }
      setState('copied')
      onCopied?.(text)
    } catch {
      setState('failed')
      onError?.()
    }
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setState('idle'), hold)
  }

  const done = state === 'copied'
  const failed = state === 'failed'
  // 失败态不换成「已复制」，只在原标签下闪一下
  const swap = done

  return (
    <button
      type="button"
      onClick={run}
      aria-live="polite"
      className={[
        'bm-motion group inline-flex items-center gap-1.5 border px-2.5 py-1',
        'text-[0.8125rem] transition-colors',
        'border-[var(--bm-border)] bg-[var(--bm-surface)] text-[var(--bm-text)]',
        'hover:bg-[var(--bm-surface-hover)]',
        failed ? 'border-[var(--bm-danger)] text-[var(--bm-danger)]' : '',
        className,
      ].join(' ')}
      style={{ borderRadius: 'var(--bm-radius-sm, 10px)' }}
    >
      <span className="relative inline-flex size-3.5 shrink-0 items-center justify-center">
        {/* 复制图标：两个叠放的方框 */}
        <svg
          viewBox="0 0 16 16"
          aria-hidden="true"
          className="absolute inset-0 size-full"
          style={{
            opacity: swap ? 0 : 1,
            transform: swap ? 'scale(0.82)' : 'scale(1)',
            transition: `opacity ${DUR_FAST} ease, transform ${DUR_FAST} ${EASE}`,
          }}
        >
          <rect x="5.2" y="5.2" width="8.2" height="8.2" rx="1.6" fill="none" stroke="currentColor" strokeWidth="1.3" />
          <path d="M10.6 5.2V3.6A1.6 1.6 0 0 0 9 2H3.6A1.6 1.6 0 0 0 2 3.6V9a1.6 1.6 0 0 0 1.6 1.6h1.6" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
        {/* 勾：描边画出来，比直接切换两张图更像「办完了」 */}
        <svg viewBox="0 0 16 16" aria-hidden="true" className="absolute inset-0 size-full">
          <path
            d="M3.2 8.4 L6.6 11.8 L12.8 4.6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              strokeDasharray: 16,
              strokeDashoffset: swap ? 0 : 16,
              transition: `stroke-dashoffset ${DUR_BEAT} ${EASE}`,
            }}
          />
        </svg>
      </span>

      {/* 两个标签叠在同一格里：格子宽度取两者较宽的那个，换字时按钮不会抖 */}
      <span className="relative grid overflow-hidden" style={{ height: '1.05em', lineHeight: '1.05em' }}>
        <span
          className="col-start-1 row-start-1 whitespace-nowrap"
          style={{
            transform: swap ? 'translateY(-100%)' : 'translateY(0)',
            transition: `transform ${DUR_BEAT} ${EASE}`,
          }}
        >
          {failed ? failedLabel : label}
        </span>
        <span
          className="col-start-1 row-start-1 whitespace-nowrap"
          style={{
            transform: swap ? 'translateY(0)' : 'translateY(100%)',
            transition: `transform ${DUR_BEAT} ${EASE}`,
          }}
        >
          {copiedLabel}
        </span>
      </span>
    </button>
  )
}

/* ─────────────── NoticeStack ───────────────
 * 新通知压在最上面，下面的依次缩小、变淡、往下让一点。
 * 关掉一条时它先缩成 0 高再卸载，剩下的重新排位 —— 不做这一下会「啪」地跳。 */

export interface NoticeItem {
  id: string
  title: ReactNode
  description?: ReactNode
  tone?: AlertTone
  /** 右侧操作（比如「查看」） */
  action?: ReactNode
}

export interface NoticeStackProps {
  /** 旧的在前、新的在后（push 顺序），组件自己倒着显示 */
  items: NoticeItem[]
  /** 最多同时显示几条，默认 3 */
  max?: number
  /** 允许逐条关闭 */
  onDismiss?: (id: string) => void
  className?: string
}

const NOTICE_TONE: Record<AlertTone, { dot: string; ring: string }> = {
  info: { dot: 'bg-[var(--bm-accent)]', ring: 'border-[var(--bm-border)]' },
  success: { dot: 'bg-[var(--bm-success)]', ring: 'border-[var(--bm-success)]/35' },
  warning: { dot: 'bg-[var(--bm-warning)]', ring: 'border-[var(--bm-warning)]/35' },
  danger: { dot: 'bg-[var(--bm-danger)]', ring: 'border-[var(--bm-danger)]/35' },
}

export function NoticeStack({ items, max = 3, onDismiss, className = '' }: NoticeStackProps) {
  // 卸载也要有动画：先把 id 标成 leaving，等一个拍子再真的移除
  const [leaving, setLeaving] = useState<string[]>([])
  const [settled, setSettled] = useState(false)

  useEffect(() => {
    const raf = requestAnimationFrame(() => setSettled(true))
    return () => cancelAnimationFrame(raf)
  }, [])

  const visible = items.slice(Math.max(0, items.length - max)).filter((n) => !leaving.includes(n.id))
  const ordered = [...visible].reverse() // 新的在前

  const dismiss = (id: string) => {
    setLeaving((prev) => [...prev, id])
    window.setTimeout(() => {
      setLeaving((prev) => prev.filter((x) => x !== id))
      onDismiss?.(id)
    }, 428)
  }

  return (
    <div className={`space-y-1.5 ${className}`}>
      {ordered.map((n, i) => {
        const t = NOTICE_TONE[n.tone ?? 'info']
        // 后排的往下让、缩小、变淡；顺序越靠后越弱
        const depth = Math.min(i, max - 1)
        return (
          <div
            key={n.id}
            // 2026-12-08：这个 div 自己在 style 里写 transition，
            // 但没挂 bm-motion —— transitions.css 的 reduced-motion 兜底
            // 只命中 .bm-motion 及其子孙，漏了它。补上类名，偏好减少动效时直接到终态。
            className="bm-motion"
            style={{
              transform: settled ? `translateY(${depth * 3}px) scale(${1 - depth * 0.015})` : 'translateY(-8px) scale(0.96)',
              opacity: settled ? 1 - depth * 0.14 : 0,
              zIndex: max - i,
              transition: `transform ${DUR_BEAT} ${EASE}, opacity ${DUR_FAST} ease`,
            }}
          >
            <div
              role="status"
              className={`bm-spread flex items-start gap-2.5 border bg-[var(--bm-surface)] p-2.5 ${t.ring}`}
              style={{ borderRadius: 'var(--bm-radius-sm, 10px)', boxShadow: 'var(--bm-shadow)' }}
            >
              <span className={`mt-1.5 size-1.5 shrink-0 rounded-full ${t.dot}`} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-[0.8125rem] font-medium text-[var(--bm-text)]">{n.title}</p>
                {n.description && (
                  <p className="mt-0.5 text-[0.75rem] leading-relaxed text-[var(--bm-text-secondary)]">{n.description}</p>
                )}
              </div>
              {n.action && <div className="shrink-0">{n.action}</div>}
              {onDismiss && (
                <button
                  type="button"
                  onClick={() => dismiss(n.id)}
                  aria-label="关闭"
                  className="shrink-0 rounded-full p-0.5 text-[var(--bm-text-muted)] transition-colors hover:text-[var(--bm-text)]"
                >
                  <svg viewBox="0 0 12 12" className="size-3" aria-hidden="true">
                    <path d="M2.5,2.5 L9.5,9.5 M9.5,2.5 L2.5,9.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

/* ─────────────── SegmentRing ───────────────
 * 分段圆环：一圈切 12/24 段，一段一段点亮。
 * 比连续弧更像「一格一格在推进」，用在配额、上传、审核进度上都合适。 */

export interface SegmentRingProps {
  value: number
  max?: number
  /** 段数，默认 24 */
  segments?: number
  /** 直径 px，默认 56 */
  size?: number
  /** 环宽 px，默认 4 */
  thickness?: number
  /** 段间空隙占每段弧长的比例 0–0.8，默认 0.32 */
  gap?: number
  tone?: 'accent' | 'success' | 'warning' | 'danger'
  /** 中间显示百分比 */
  showLabel?: boolean
  /** 无障碍标签，默认「进度」 */
  label?: string
  className?: string
}

const RING_TONE = {
  accent: 'text-[var(--bm-accent)]',
  success: 'text-[var(--bm-success)]',
  warning: 'text-[var(--bm-warning)]',
  danger: 'text-[var(--bm-danger)]',
}

export function SegmentRing({
  value,
  max = 100,
  segments = 24,
  size = 56,
  thickness = 4,
  gap = 0.32,
  tone = 'accent',
  showLabel = false,
  label = '进度',
  className = '',
}: SegmentRingProps) {
  const safeMax = max <= 0 ? 1 : max
  const pct = Math.min(100, Math.max(0, (value / safeMax) * 100))
  const lit = Math.round((pct / 100) * segments)
  const r = (size - thickness) / 2
  const c = 2 * Math.PI * r
  const seg = c / segments
  const dash = seg * (1 - gap)

  return (
    <span
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`relative inline-grid place-items-center ${RING_TONE[tone]} ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox={`0 0 ${size} ${size}`} className="size-full -rotate-90" aria-hidden="true">
        {Array.from({ length: segments }, (_, i) => (
          <circle
            key={i}
            className="bm-motion-seg"
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth={thickness}
            strokeLinecap="butt"
            strokeDasharray={`${dash} ${c - dash}`}
            strokeDashoffset={-i * seg}
            style={{
              // 点亮的段一个一个来，延迟按段序递增，形成扫过去的观感
              opacity: i < lit ? 1 : 0.16,
              transition: `opacity ${DUR_FAST} ease ${i * 14}ms`,
            }}
          />
        ))}
      </svg>
      {showLabel && (
        <span className="absolute text-[0.6875rem] font-medium tabular-nums text-[var(--bm-text)]">
          {Math.round(pct)}%
        </span>
      )}
    </span>
  )
}

/* ─────────────── UnderlineTabs ───────────────
 * 标签切换时下划线不是瞬移过去，而是「先伸出去、再收回来」：
 *   位移用快曲线（240ms），宽度用慢半拍的弹簧（428ms）。
 *   跨距大时左端先到、右端还在路上，线被拉长；随后宽度收拢回标签宽度。
 *   眼睛一路跟着线走，所以不会「丢位置」。
 *
 * 两条来自实测的讲究：
 *   1. 下划线要比文字宽（左右各 spread px）。等宽的话位移量太小，弹性看不出来。
 *   2. 首帧不播过渡 —— 测量完成前宽度是 0，直接带 transition 会从 0 飞出来。 */

export interface UnderlineTab {
  key: string
  label: ReactNode
}

export interface UnderlineTabsProps {
  tabs: UnderlineTab[]
  value: string
  onChange: (key: string) => void
  /** 下划线在文字外左右各伸出多少 px */
  spread?: number
  className?: string
  tabClassName?: string
}

export function UnderlineTabs({
  tabs,
  value,
  onChange,
  spread = 10,
  className = '',
  tabClassName = '',
}: UnderlineTabsProps) {
  const listRef = useRef<HTMLDivElement | null>(null)
  const markRef = useRef<HTMLSpanElement | null>(null)
  const prevRef = useRef<{ left: number; width: number } | null>(null)
  const firstRef = useRef(true)
  const [ready, setReady] = useState(false)

  /* 三段位移：起点 → 并集（先伸出去）→ 终点（再收回来）。
     只改 left 不动 width 就只是平移；两端要各自跑，才看得见「拉长」。 */
  const sync = useCallback(
    (animate: boolean) => {
      const list = listRef.current
      const mark = markRef.current
      if (!list || !mark) return

      const active = list.querySelector<HTMLElement>('[data-active="true"]')
      if (!active) return

      const to = { left: active.offsetLeft - spread, width: active.offsetWidth + spread * 2 }
      const from = prevRef.current
      prevRef.current = to

      const put = (name: string, px: number) => mark.style.setProperty(name, `${px}px`)

      if (!animate || !from) {
        put('--bm-mark-from-l', to.left)
        put('--bm-mark-from-w', to.width)
        put('--bm-mark-union-l', to.left)
        put('--bm-mark-union-w', to.width)
        put('--bm-mark-to-l', to.left)
        put('--bm-mark-to-w', to.width)
        mark.classList.remove('is-run')
        return
      }

      const unionLeft = Math.min(from.left, to.left)
      const unionRight = Math.max(from.left + from.width, to.left + to.width)

      put('--bm-mark-from-l', from.left)
      put('--bm-mark-from-w', from.width)
      put('--bm-mark-union-l', unionLeft)
      put('--bm-mark-union-w', unionRight - unionLeft)
      put('--bm-mark-to-l', to.left)
      put('--bm-mark-to-w', to.width)

      // 同名动画不会自动重播：先摘 class，强排一次版，再挂回去
      mark.classList.remove('is-run')
      void mark.offsetWidth
      mark.classList.add('is-run')
    },
    [spread],
  )

  useLayoutEffect(() => {
    sync(!firstRef.current)
    firstRef.current = false
  }, [value, tabs.length, sync])

  useEffect(() => {
    const frame = requestAnimationFrame(() => setReady(true))
    const list = listRef.current
    const observer =
      typeof ResizeObserver !== 'undefined' && list ? new ResizeObserver(() => sync(false)) : null
    if (list) observer?.observe(list)
    const onResize = () => sync(false)
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(frame)
      observer?.disconnect()
      window.removeEventListener('resize', onResize)
    }
  }, [sync])

  return (
    <div ref={listRef} className={`bm-underline-tabs ${className}`.trim()} role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          type="button"
          role="tab"
          aria-selected={tab.key === value}
          data-active={tab.key === value ? 'true' : 'false'}
          onClick={() => onChange(tab.key)}
          className={['bm-underline-tab', tabClassName].filter(Boolean).join(' ')}
        >
          {tab.label}
        </button>
      ))}
      <span
        ref={markRef}
        aria-hidden="true"
        className={['bm-underline-mark', ready ? 'is-ready' : ''].join(' ')}
      />
    </div>
  )
}

/* ─────────────── CountUp ───────────────
 * 数字不直接给结果，从 from 滚到 to。进视口才跑。
 * 时长是「动画」不是「过渡」，所以不吃 200/428 两个 token ——
 * 数字要让人看清在跳，1500ms 起步；写死成 428ms 会像闪一下。 */

export interface CountUpProps {
  to: number
  from?: number
  duration?: number
  decimals?: number
  prefix?: string
  suffix?: string
  /** 千分位，默认开 */
  separator?: boolean
  className?: string
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)

export function CountUp({
  to,
  from = 0,
  duration = 1500,
  decimals = 0,
  prefix = '',
  suffix = '',
  separator = true,
  className = '',
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement | null>(null)
  const [value, setValue] = useState(from)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (typeof window === 'undefined') {
      setValue(to)
      return
    }

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setValue(to)
      setStarted(true)
      return
    }

    let frame = 0
    const run = () => {
      const t0 = performance.now()
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / duration)
        setValue(from + (to - from) * easeOutCubic(p))
        if (p < 1) frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setStarted(true)
            run()
            observer.disconnect()
          }
        }
      },
      { threshold: 0.4 },
    )
    observer.observe(el)

    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [to, from, duration])

  const text = separator
    ? value.toLocaleString('zh-CN', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })
    : value.toFixed(decimals)

  return (
    <span ref={ref} className={className} data-started={started ? 'true' : 'false'}>
      {prefix}
      {text}
      {suffix}
    </span>
  )
}

/* ─────────────── HoverLift ───────────────
 * 悬停上浮 + 阴影加深。位移只给 2~6px，再多就像在抖。
 * 位移量走 CSS 变量，hover 媒体查询在 CSS 里判 —— 触屏没有 hover，不能靠 JS 猜。 */

export interface HoverLiftProps {
  children: ReactNode
  /** 上浮多少 px，默认 4 */
  lift?: number
  className?: string
}

export function HoverLift({ children, lift = 4, className = '' }: HoverLiftProps) {
  return (
    <div
      className={`bm-lift ${className}`.trim()}
      style={{ ['--bm-lift-y' as string]: `${lift}px` } as CSSProperties}
    >
      {children}
    </div>
  )
}

/* ─────────────── Stagger ───────────────
 * 一组元素不同时进，按顺序依次进。间隔走 transitionDelay，每条 +step ms。
 * 不用 cloneElement：直接量 DOM 子元素逐个设 delay，子元素是什么组件都行。 */

export interface StaggerProps {
  children: ReactNode
  /** 每一项比上一项晚多少 ms，默认 80 */
  step?: number
  /** 第一项之前先等多少 ms */
  offset?: number
  /** 进视口多少算出现，默认 0.15 */
  threshold?: number
  /** 只播一次，默认 true */
  once?: boolean
  className?: string
}

export function Stagger({
  children,
  step = 80,
  offset = 0,
  threshold = 0.15,
  once = true,
  className = '',
}: StaggerProps) {
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const items = Array.from(el.children) as HTMLElement[]
    items.forEach((item, index) => {
      item.style.transitionDelay = `${offset + index * step}ms`
    })

    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) {
      el.classList.add('is-in')
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.classList.add('is-in')
            if (once) observer.disconnect()
          } else if (!once) {
            el.classList.remove('is-in')
          }
        }
      },
      { threshold },
    )
    observer.observe(el)

    return () => observer.disconnect()
  }, [step, offset, threshold, once])

  return (
    <div ref={ref} className={`bm-stagger ${className}`.trim()}>
      {children}
    </div>
  )
}

/* ─────────────── Shimmer ───────────────
 * 骨架屏占位条：底色 + 一道高光从左扫到右。
 * 高光走 ::after 的 transform，不改 background-position —— 后者每帧重绘整条渐变。 */

export interface ShimmerProps {
  width?: number | string
  height?: number | string
  radius?: number | string
  className?: string
}

export function Shimmer({ width = '100%', height = 12, radius = 6, className = '' }: ShimmerProps) {
  return (
    <span
      aria-hidden="true"
      className={`bm-shimmer ${className}`.trim()}
      style={{
        width,
        height,
        borderRadius: radius,
        // 底色写 inline 是有原因的：宿主或主题里若有一条 `background: <gradient>` 简写，
        // 它会把 CSS 里的 background-color 一起重置掉，实测底色会变成透明。
        // inline 的优先级压得住简写，颜色本身仍由 --bm-shimmer-base 决定，主题照样能改。
        backgroundColor: 'var(--bm-shimmer-base, rgba(0, 0, 0, 0.08))',
        backgroundImage: 'none',
      }}
    />
  )
}

/* ─────────────── TextScramble ───────────────
 * 进场时先是一串乱跳的字符，再逐个定格成真字。
 * 每个字「定格」的时刻按索引均分整段时长，所以一定是左到右依次还原；
 * 随机的只是「还没定格的位显示哪个字」。 */

const SCRAMBLE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&*+-<>'

export interface TextScrambleProps {
  text: string
  /** 整段多久还原完，默认 900ms */
  duration?: number
  /** 每多少 ms 换一批乱码，默认 45 */
  tick?: number
  chars?: string
  className?: string
}

export function TextScramble({
  text,
  duration = 900,
  tick = 45,
  chars = SCRAMBLE_CHARS,
  className = '',
}: TextScrambleProps) {
  const ref = useRef<HTMLSpanElement | null>(null)
  const [display, setDisplay] = useState(text)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const reduce =
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setDisplay(text)
      return
    }

    let timer = 0
    const frames = Math.max(1, Math.round(duration / tick))

    const run = () => {
      let frame = 0
      timer = window.setInterval(() => {
        frame += 1
        const settled = (text.length * frame) / frames
        let out = ''
        for (let i = 0; i < text.length; i += 1) {
          const ch = text[i]
          out += ch === ' ' || i < settled ? ch : chars[Math.floor(Math.random() * chars.length)]
        }
        setDisplay(out)
        if (frame >= frames) {
          window.clearInterval(timer)
          setDisplay(text)
        }
      }, tick)
    }

    if (typeof IntersectionObserver === 'undefined') {
      run()
      return () => window.clearInterval(timer)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            observer.disconnect()
            run()
          }
        }
      },
      { threshold: 0.3 },
    )
    observer.observe(el)

    return () => {
      observer.disconnect()
      window.clearInterval(timer)
    }
  }, [text, duration, tick, chars])

  return (
    <span ref={ref} className={`bm-scramble ${className}`.trim()}>
      {display}
    </span>
  )
}

/* ─────────────── Typewriter ───────────────
 * 一个字符接一个出现，打完停一下再删掉打下一行。
 * 只适合 hero 文案和一句标语 —— 正文用它，读者会等得不耐烦。 */

export interface TypewriterProps {
  lines: string[]
  /** 每个字符多少 ms，默认 55 */
  speed?: number
  /** 打完一行停多久，默认 1600 */
  pause?: number
  /** 是否循环，默认 true */
  loop?: boolean
  cursor?: boolean
  className?: string
}

export function Typewriter({
  lines,
  speed = 55,
  pause = 1600,
  loop = true,
  cursor = true,
  className = '',
}: TypewriterProps) {
  const ref = useRef<HTMLSpanElement | null>(null)
  const [shown, setShown] = useState('')
  const [started, setStarted] = useState(false)
  const linesKey = lines.join('\u0000')

  useEffect(() => {
    const el = ref.current
    if (!el || started) return

    if (typeof IntersectionObserver === 'undefined') {
      setStarted(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            observer.disconnect()
            setStarted(true)
          }
        }
      },
      { threshold: 0.3 },
    )
    observer.observe(el)

    return () => observer.disconnect()
  }, [started])

  useEffect(() => {
    if (!started || lines.length === 0) return

    const reduce =
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setShown(lines.join(' / '))
      return
    }

    let timer = 0
    let index = 0
    let count = 0
    let deleting = false

    const step = () => {
      const current = lines[index] ?? ''
      if (!deleting) {
        count += 1
        setShown(current.slice(0, count))
        if (count >= current.length) {
          if (!loop && index === lines.length - 1) return
          deleting = true
          timer = window.setTimeout(step, pause)
          return
        }
        timer = window.setTimeout(step, speed)
        return
      }

      count -= 1
      setShown(current.slice(0, count))
      if (count <= 0) {
        deleting = false
        index = (index + 1) % lines.length
        timer = window.setTimeout(step, speed * 4)
        return
      }
      timer = window.setTimeout(step, speed / 2)
    }

    timer = window.setTimeout(step, speed)
    return () => window.clearTimeout(timer)
  }, [started, linesKey, speed, pause, loop])

  return (
    <span ref={ref} className={`bm-typewriter ${className}`.trim()}>
      {shown}
      {cursor ? <span className="bm-type-cursor" aria-hidden="true" /> : null}
    </span>
  )
}
