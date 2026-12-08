/**
 * @beiming-ui/core
 *
 * 通用组件与语义 token 契约。
 *
 * 这里**只有中性的东西**：组件结构、交互、--bm-* 变量槽位。
 * 一个色值都没有，也没有任何风格化装饰 —— 所以同一批组件
 * 在 theme-ink（水墨）和 theme-neutral（中性极简）下都成立。
 *
 * 风格专属的东西（墨痕、印章、水墨图案）在各 theme 包里。
 */

export { Button } from './components/Button'
export type { ButtonProps, ButtonVariant, ButtonSize } from './components/Button'

export { Input, Textarea, Field, Card, Badge } from './components/Primitives'
export type {
  InputProps, TextareaProps, FieldProps, CardProps, BadgeProps, BadgeTone,
} from './components/Primitives'

/* 表单控件 */
export { Select, Checkbox, Switch, RadioGroup, Slider } from './components/FormControls'
export type {
  SelectProps, SelectOption,
  CheckboxProps, SwitchProps,
  RadioGroupProps, RadioOption,
  SliderProps,
} from './components/FormControls'

/* 反馈 */
export { Alert, Spinner, Skeleton, Progress, Tooltip } from './components/Feedback'
export type {
  AlertProps, AlertTone,
  SpinnerProps, SkeletonProps, ProgressProps, TooltipProps,
} from './components/Feedback'

/* 翻页 / 转场 */
export { FlipSurface } from './components/FlipSurface'
export type { FlipSurfaceProps, FlipVariant } from './components/FlipSurface'

/* 微交互（复制完成 / 通知堆叠 / 分段圆环） */
export {
  CopyChip, NoticeStack, SegmentRing, UnderlineTabs, CountUp, HoverLift, Stagger,
  Shimmer, TextScramble, Typewriter,
} from './components/Motion'
export type {
  CopyChipProps, NoticeItem, NoticeStackProps, SegmentRingProps,
  UnderlineTab, UnderlineTabsProps, CountUpProps, HoverLiftProps, StaggerProps,
  ShimmerProps, TextScrambleProps, TypewriterProps,
} from './components/Motion'

/* 指针类（磁性按钮 / 边缘流光 / 聚光灯）—— 移动端不启用，判据在组件里 */
export { MagneticButton, BorderBeam, Spotlight } from './components/PointerMotion'
export type {
  MagneticButtonProps, BorderBeamProps, SpotlightProps,
} from './components/PointerMotion'

/* 页面级滚动编排（视差 / 吸顶导航 / 滚动渐现 / 悬停菜单 / 开场揭开 /
 * 跑马灯 / 横向滚动 / 遮罩展开 / 滚动叙事）—— 与微交互分开，见 ScrollMotion.tsx 头注释 */
export {
  Parallax, StickyHeader, RevealOnScroll, HoverMenu, IntroOverlay,
  Marquee, HorizontalScroll, MaskReveal, ScrollNarrative,
} from './components/ScrollMotion'
export type {
  ParallaxProps, StickyHeaderProps, RevealOnScrollProps,
  HoverMenuItem, HoverMenuProps, IntroOverlayProps, MarqueeProps,
  HorizontalScrollProps, MaskDirection, MaskRevealProps, ScrollNarrativeProps,
} from './components/ScrollMotion'

export { themeToCss, themesToCss } from './tokens'
export type { ThemeTokens, ThemeDefinition } from './tokens'