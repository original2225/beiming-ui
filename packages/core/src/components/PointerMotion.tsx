/**
 * 北冥 UI · 指针类动效
 *
 * MagneticButton / BorderBeam / Spotlight
 *
 * 这三件都要跟着鼠标走，所以单独一个文件：**移动端一律不做**。
 * 判据交给媒体查询 (hover: hover) and (pointer: fine)，
 * 不要用 JS 猜设备 —— 带触摸屏的笔记本会同时命中两种输入。
 *
 * 零色值：光斑和流光都从 --bm-* 槽位取，默认值是中性 rgba。
 */

import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'

function canHover(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches
}

function prefersReduced(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/* ─────────────── MagneticButton ───────────────
 * 指针靠近时按钮被「吸」过去，位移是指针到中心距离的一个比例。
 * 只给主 CTA 用 —— 全站每个按钮都吸，页面会像在有风。
 *
 * 跟手的时候不能挂 transition（会滞后一帧、显得黏）；只有归零那一下才补，
 * 否则松手瞬间按钮会「啪」地弹回原位。 */

export interface MagneticButtonProps {
  children: ReactNode
  /** 吸力 0~1，默认 0.32。超过 0.5 会让人觉得按钮要跑 */
  strength?: number
  /** 感应半径（在按钮外再扩多少 px），默认 90 */
  radius?: number
  className?: string
  onClick?: () => void
  disabled?: boolean
  type?: 'button' | 'submit'
  style?: CSSProperties
}

export function MagneticButton({
  children,
  strength = 0.32,
  radius = 90,
  className = '',
  style,
  onClick,
  disabled = false,
  type = 'button',
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement | null>(null)
  const [offset, setOffset] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const el = ref.current
    if (!el || !canHover() || prefersReduced()) return

    let frame = 0
    const onMove = (event: MouseEvent) => {
      const rect = el.getBoundingClientRect()
      const dx = event.clientX - (rect.left + rect.width / 2)
      const dy = event.clientY - (rect.top + rect.height / 2)
      const reach = Math.max(rect.width, rect.height) / 2 + radius
      const next = Math.hypot(dx, dy) > reach ? { x: 0, y: 0 } : { x: dx * strength, y: dy * strength }
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setOffset(next))
    }

    window.addEventListener('mousemove', onMove)
    return () => {
      window.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(frame)
    }
  }, [strength, radius])

  const atRest = offset.x === 0 && offset.y === 0

  return (
    <button
      ref={ref}
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`bm-magnetic ${className}`.trim()}
      style={{
        ...style,
        transform: `translate3d(${offset.x.toFixed(2)}px, ${offset.y.toFixed(2)}px, 0)`,
        transition: atRest ? 'transform var(--bm-dur-beat) var(--bm-ease-spring)' : 'none',
      }}
    >
      {children}
    </button>
  )
}

/* ─────────────── BorderBeam ───────────────
 * 一段高光沿卡片边框循环流动。
 * 做法是 conic-gradient + mask 抠出 1px 边：只有边框那一圈有颜色，中间是空的，
 * 所以内容不用躲，也不怕内容有背景色。
 *
 * 注意：靠 @property 注册角度变量才能过渡，写 @keyframes 改普通变量是不动的。 */

export interface BorderBeamProps {
  children: ReactNode
  /** 转一圈多久，默认 4200ms */
  duration?: number
  /** 描边宽度，默认 1px */
  width?: number
  className?: string
  style?: CSSProperties
}

export function BorderBeam({ children, duration = 4200, width = 1, className = '', style }: BorderBeamProps) {
  return (
    <div
      className={`bm-beam ${className}`.trim()}
      style={
        {
          ...style,
          '--bm-beam-dur': `${duration}ms`,
          '--bm-beam-w': `${width}px`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  )
}

/* ─────────────── Spotlight ───────────────
 * 指针经过的地方被照亮，其余压暗。
 * 光斑位置写进 CSS 变量，由 ::before 的 radial-gradient 读 —— 
 * 这样每帧只改两个变量，不重写整条渐变。 */

export interface SpotlightProps {
  children: ReactNode
  /** 光斑半径，默认 280px */
  size?: number
  className?: string
  style?: CSSProperties
}

export function Spotlight({ children, size = 280, className = '', style }: SpotlightProps) {
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !canHover() || prefersReduced()) return

    let frame = 0
    const onMove = (event: MouseEvent) => {
      const rect = el.getBoundingClientRect()
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        el.style.setProperty('--bm-spot-x', `${event.clientX - rect.left}px`)
        el.style.setProperty('--bm-spot-y', `${event.clientY - rect.top}px`)
      })
    }
    const onLeave = () => {
      el.style.setProperty('--bm-spot-x', '50%')
      el.style.setProperty('--bm-spot-y', '50%')
    }

    el.addEventListener('mousemove', onMove)
    el.addEventListener('mouseleave', onLeave)
    return () => {
      el.removeEventListener('mousemove', onMove)
      el.removeEventListener('mouseleave', onLeave)
      cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div
      ref={ref}
      className={`bm-spotlight ${className}`.trim()}
      style={{ '--bm-spot-size': `${size}px`, ...style } as CSSProperties}
    >
      {children}
    </div>
  )
}
