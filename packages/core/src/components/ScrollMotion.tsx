/**
 * 北冥 UI · 滚动编排动效
 *
 * 9 个页面级动效组件（来自「网站设计师必懂的 9 种动效」）：
 *   Parallax 视差 / StickyHeader 吸顶导航 / RevealOnScroll 滚动渐现 /
 *   HoverMenu 悬停菜单 / IntroOverlay 开场揭开 / Marquee 跑马灯 /
 *   HorizontalScroll 横向滚动 / MaskReveal 遮罩展开 / ScrollNarrative 滚动叙事
 *
 * 跟 Motion.tsx 的关系：那一批是元素级微交互（一个按钮自己的反馈），
 * 这一批是页面编排（整页怎么滚、导航怎么粘、内容怎么进出场）。
 * 两者共用同一套运动 token，但不放在同一个文件里 —— 心智不同，改起来会互相污染。
 *
 * 三条口径（跟微交互一致）：
 *   1. 一根曲线 --bm-ease-spring；两个时长 --bm-dur-fast / --bm-dur-beat。
 *   2. 零色值：颜色只从 --bm-* 槽位取。
 *   3. prefers-reduced-motion 一律直达终态 —— 元素照样出现，只是不做补间。
 *
 * 备用行为：所有滚动驱动都优先用浏览器原生能力（IntersectionObserver /
 * animation-timeline），滚动监听只做「进度」这类必须自己算的场合，
 * 并且一律 requestAnimationFrame 节流、只写 transform。
 */

import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ElementType, ReactNode } from 'react'

function reducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** 进入视口就置 true。once=false 时离开视口会复位（可重复播放）。 */
function useInView<T extends HTMLElement>(once = true, rootMargin = '0px 0px -12% 0px') {
  const ref = useRef<T | null>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reducedMotion() || typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setInView(true)
            if (once) io.disconnect()
          } else if (!once) {
            setInView(false)
          }
        }
      },
      { rootMargin, threshold: 0.12 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [once, rootMargin])

  return { ref, inView }
}

/* ─────────────── 1. 视差 ───────────────
 * 里层随滚动在纵向平移，方向由 from/to 控制（默认往下 6% → 往上 -6%）。
 * 实现交给 CSS 的 animation-timeline: view()（见 scroll-motion.css）：
 * 合成线程自己跑，不用 JS 每帧读 scrollY。浏览器不支持时就是静止画面。 */

export interface ParallaxProps {
  children: ReactNode
  /** 起点偏移，单位 %（正数=起始在下） */
  from?: number
  /** 终点偏移，单位 % */
  to?: number
  className?: string
}

export function Parallax({ children, from = 6, to = -6, className = '' }: ParallaxProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const layerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const layer = layerRef.current
    if (!wrap || !layer) return
    // 减少动效偏好：不动，保持原位
    if (reducedMotion()) {
      layer.style.transform = ''
      return
    }

    let ticking = false
    const apply = () => {
      ticking = false
      const rect = wrap.getBoundingClientRect()
      const vh = window.innerHeight || 1
      // 0 = 刚进入视口下沿，1 = 完全离开上沿
      const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh + rect.height || 1)))
      const offset = from + (to - from) * progress
      layer.style.transform = `translate3d(0, ${offset.toFixed(2)}%, 0)`
    }
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(apply)
    }

    apply()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', apply)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', apply)
      layer.style.transform = ''
    }
  }, [from, to])

  return (
    <div ref={wrapRef} className={`bm-parallax ${className}`.trim()}>
      <div ref={layerRef} className="bm-parallax-layer">
        {children}
      </div>
    </div>
  )
}

/* ─────────────── 2. 吸顶导航 ───────────────
 * 滚过阈值变矮（is-condensed）；向下滚时收起（is-hidden），向上滚立刻回来。
 * 只绑一个 passive scroll + rAF，只改类名，不改内联样式。 */

export interface StickyHeaderProps {
  children: ReactNode
  /** 向下滚动时是否把导航藏起来（往上滚会立刻出来） */
  hideOnScrollDown?: boolean
  /** 超过这个滚动距离开始变矮 */
  condenseAfter?: number
  /** 吸附位置，px —— 上面还有公告条 / 宿主自己的顶栏时用 */
  top?: number
  className?: string
}

export function StickyHeader({
  children,
  hideOnScrollDown = true,
  condenseAfter = 48,
  top = 0,
  className = '',
}: StickyHeaderProps) {
  const lastY = useRef(0)
  const [hidden, setHidden] = useState(false)
  const [condensed, setCondensed] = useState(false)

  useEffect(() => {
    let ticking = false
    const apply = () => {
      ticking = false
      const y = window.scrollY
      const goingDown = y > lastY.current
      if (hideOnScrollDown && goingDown && y > 160) setHidden(true)
      else if (!goingDown || y <= 160) setHidden(false)
      setCondensed(y > condenseAfter)
      lastY.current = y
    }
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(apply)
    }
    lastY.current = window.scrollY
    apply()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [hideOnScrollDown, condenseAfter])

  return (
    <div
      className={[
        'bm-stickyhead',
        hidden ? 'is-hidden' : '',
        condensed ? 'is-condensed' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ '--bm-stickyhead-top': `${top}px` } as CSSProperties}
    >
      {children}
    </div>
  )
}

/* ─────────────── 3. 滚动渐现 ───────────────
 * 进视口：淡入 + 上移到位。位移只给 16px 是有意的 —— 弹簧曲线在 16px 上
 * 只过冲 1px 看不出来，给到 40px 就会晃。delay 用来做「阶梯式」进场。 */

export interface RevealOnScrollProps {
  children: ReactNode
  /** 延迟，ms（同一排卡片按索引递增就有瀑布感） */
  delay?: number
  /** 起始下移量，px */
  offset?: number
  /** 只播一次（默认）；false 时离开视口会复位 */
  once?: boolean
  as?: 'div' | 'section' | 'article' | 'li' | 'p'
  className?: string
}

export function RevealOnScroll({
  children,
  delay = 0,
  offset = 16,
  once = true,
  as = 'div',
  className = '',
}: RevealOnScrollProps) {
  const { ref, inView } = useInView<HTMLElement>(once)
  const Tag = as as ElementType

  return (
    <Tag
      ref={ref as never}
      className={['bm-reveal', inView ? 'is-in' : '', className].filter(Boolean).join(' ')}
      style={{ '--bm-reveal-delay': `${delay}ms`, '--bm-reveal-offset': `${offset}px` } as CSSProperties}
    >
      {children}
    </Tag>
  )
}

/* ─────────────── 4. 悬停菜单 ───────────────
 * 鼠标悬停、键盘 focus、触屏点击三种都能开；Esc 和点外部关闭。 */

export interface HoverMenuItem {
  key: string
  label: ReactNode
  description?: ReactNode
  onSelect?: () => void
}

export interface HoverMenuProps {
  label: ReactNode
  items: HoverMenuItem[]
  className?: string
  triggerClassName?: string
  panelClassName?: string
}

export function HoverMenu({
  label,
  items,
  className = '',
  triggerClassName = '',
  panelClassName = '',
}: HoverMenuProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div
      ref={rootRef}
      className={['bm-hovermenu', open ? 'is-open' : '', className].filter(Boolean).join(' ')}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={triggerClassName}
      >
        {label}
      </button>
      <div role="menu" className={['bm-hovermenu-panel', panelClassName].filter(Boolean).join(' ')}>
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              item.onSelect?.()
            }}
            className="block w-full text-left"
          >
            <span className="block text-[0.8125rem] font-medium text-[var(--bm-text)]">{item.label}</span>
            {item.description ? (
              <span className="mt-0.5 block text-[0.6875rem] leading-relaxed text-[var(--bm-text-muted)]">
                {item.description}
              </span>
            ) : null}
          </button>
        ))}
      </div>
    </div>
  )
}

/* ─────────────── 5. 开场揭开 ───────────────
 * 首屏盖一层，到时间把盖子往上收走。hold 是「盖多久」，
 * 内容一直在下面，揭完直接可交互（pointer-events 一起关掉）。 */

export interface IntroOverlayProps {
  children: ReactNode
  /** 遮罩停留多久再揭开，ms */
  hold?: number
  /** 揭开后回调（比如开始播放底下的视频） */
  onDone?: () => void
  className?: string
}

export function IntroOverlay({ children, hold = 700, onDone, className = '' }: IntroOverlayProps) {
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (reducedMotion()) {
      setDone(true)
      onDone?.()
      return
    }
    const timer = setTimeout(() => {
      setDone(true)
      onDone?.()
    }, hold)
    return () => clearTimeout(timer)
  }, [hold, onDone])

  return <div className={['bm-intro', done ? 'is-done' : '', className].filter(Boolean).join(' ')}>{children}</div>
}

/* ─────────────── 6. 跑马灯 ───────────────
 * 内容复制两份首尾相接，整条轨道平移 -50% 后无缝回头。
 * 每份自带右 padding（= 间距），接缝才不会挤在一起。 */

export interface MarqueeProps {
  children: ReactNode
  /** 跑完一轮的秒数；内容越长应该给越大，不然会飞 */
  duration?: number
  direction?: 'left' | 'right'
  /** hover 时暂停（默认）/ always / never */
  pause?: 'hover' | 'always' | 'never'
  /** 两份之间的间距，px */
  gap?: number
  className?: string
}

export function Marquee({
  children,
  duration = 18,
  direction = 'left',
  pause = 'hover',
  gap = 32,
  className = '',
}: MarqueeProps) {
  return (
    <div
      className={['bm-marquee', className].filter(Boolean).join(' ')}
      data-direction={direction}
      data-pause={pause}
      style={{ '--bm-marquee-gap': `${gap}px` } as CSSProperties}
    >
      <div className="bm-marquee-track" style={{ '--bm-marquee-duration': `${duration}s` } as CSSProperties}>
        <div className="bm-marquee-item">{children}</div>
        <div className="bm-marquee-item" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  )
}

/* ─────────────── 7. 横向滚动 ───────────────
 * 外层高度 = 一屏 + 轨道的溢出宽度；内层 sticky 钉住，滚动进度映射成 translateX。
 * 不接管滚轮事件 —— 用户照常滚，轨道跟着走，手感不会「抢」。 */

export interface HorizontalScrollProps {
  children: ReactNode
  className?: string
  trackClassName?: string
}

export function HorizontalScroll({ children, className = '', trackClassName = '' }: HorizontalScrollProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const trackRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const track = trackRef.current
    if (!wrap || !track) return

    let extra = 0
    let ticking = false

    const apply = () => {
      ticking = false
      if (extra <= 0) {
        track.style.transform = 'translate3d(0, 0, 0)'
        return
      }
      const rect = wrap.getBoundingClientRect()
      const progress = Math.min(1, Math.max(0, -rect.top / extra))
      track.style.transform = `translate3d(${(-progress * extra).toFixed(1)}px, 0, 0)`
    }

    const measure = () => {
      extra = Math.max(0, track.scrollWidth - window.innerWidth)
      wrap.style.height = extra > 0 ? `calc(100vh + ${extra}px)` : ''
      apply()
    }

    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(apply)
    }

    measure()
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    observer?.observe(track)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', measure)

    return () => {
      observer?.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', measure)
      wrap.style.height = ''
      track.style.transform = ''
    }
  }, [])

  return (
    <div ref={wrapRef} className={`bm-hscroll ${className}`.trim()}>
      <div className="bm-hscroll-viewport">
        <div ref={trackRef} className={['bm-hscroll-track', trackClassName].filter(Boolean).join(' ')}>
          {children}
        </div>
      </div>
    </div>
  )
}

/* ─────────────── 8. 遮罩展开 ───────────────
 * 进视口后 clip-path 从某条边把内容「擦」出来。
 * 比 opacity 有方向感，比整块位移便宜（只重绘遮罩内像素）。 */

export type MaskDirection = 'left' | 'right' | 'top' | 'bottom' | 'circle'

export interface MaskRevealProps {
  children: ReactNode
  from?: MaskDirection
  delay?: number
  className?: string
}

export function MaskReveal({ children, from = 'left', delay = 0, className = '' }: MaskRevealProps) {
  const { ref, inView } = useInView<HTMLDivElement>(true)

  // 坑：被 clip-path 完全裁掉的元素，IntersectionObserver 算出的比例是 0，
  // 永远等不到「进入视口」——自己观察自己会死锁。
  // 所以观察的是外层包装（不裁剪），裁剪只作用在内层。
  return (
    <div ref={ref} className={['bm-mask-wrap', className].filter(Boolean).join(' ')}>
      <div
        data-from={from}
        className={['bm-mask', inView ? 'is-in' : ''].join(' ')}
        style={{ '--bm-mask-delay': `${delay}ms` } as CSSProperties}
      >
        {children}
      </div>
    </div>
  )
}

/* ─────────────── 9. 滚动叙事 ───────────────
 * 每个 step 自己 sticky 一屏、叠着往上推；已经过去的步骤压暗后退一档。
 * 进度按「外层总高度 - 一屏」算，所以最后一个 step 会自然停在屏上。 */

export interface ScrollNarrativeProps {
  steps: ReactNode[]
  className?: string
  stepClassName?: string
}

export function ScrollNarrative({ steps, className = '', stepClassName = '' }: ScrollNarrativeProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return

    let ticking = false
    const apply = () => {
      ticking = false
      const total = wrap.offsetHeight - window.innerHeight
      if (total <= 0) return
      const progress = Math.min(1, Math.max(0, -wrap.getBoundingClientRect().top / total))
      const next = Math.min(steps.length - 1, Math.floor(progress * steps.length))
      setActive((current) => (current === next ? current : next))
    }
    const onScroll = () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(apply)
    }

    apply()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', apply)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', apply)
    }
  }, [steps.length])

  return (
    <div ref={wrapRef} className={`bm-narrative ${className}`.trim()}>
      {steps.map((step, index) => (
        <section
          // 步骤顺序是内容本身，索引即身份
          // eslint-disable-next-line react/no-array-index-key
          key={index}
          className={['bm-narrative-step', stepClassName].filter(Boolean).join(' ')}
          data-past={index < active}
        >
          <div>{step}</div>
        </section>
      ))}
    </div>
  )
}
