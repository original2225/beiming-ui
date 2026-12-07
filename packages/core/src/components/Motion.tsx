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

import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'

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
