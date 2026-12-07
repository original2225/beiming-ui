#!/usr/bin/env node
/**
 * 北冥 UI · 分层与动效守卫（2026-12-08 起）。
 *
 * 来源：vercel-labs web-design-guidelines 的静态可判项 + 本库自己的分层原则。
 * 教训卡：knowledge_base/reflections/2026-12-08-0054-...北冥官网美化的外部资源...
 *
 * 硬失败（exit 1）：
 *   R1  transition: all —— 会把 outline/width/background-image 一起补间。
 *   R2  core 出现品牌色 —— core 只许中性（黑/白 + 透明度）。
 *       允许：rgba(0,0,0,x) / rgba(255,255,255,x) / #000 / #fff / transparent / currentColor
 *       禁止：#hex 其它值、rgb()/rgba() 其它通道、hsl()
 *       颜色属于 theme；core 里一出现品牌色，水墨/中性两套皮肤就不成立了。
 * 只报告（不失败）：
 *   R3  单条过渡/动画时长 > 300ms（--bm-dur-beat 428ms 是刻意的节日拍，看清单确认即可）
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const coreSrc = join(process.cwd(), 'packages', 'core', 'src')
// 这些文件描述的是结构，不是皮肤：transitions.css 的阴影色是中性黑，允许
const hard = []
const soft = []

function isNeutralColor(token) {
  const t = token.toLowerCase()
  if (t === '#000' || t === '#fff' || t === '#000000' || t === '#ffffff') return true
  const m = t.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/)
  if (!m) return false
  const [r, g, b] = [m[1], m[2], m[3]].map(Number)
  return r === g && g === b // 纯灰阶
}

function check(file) {
  const text = readFileSync(file, 'utf8')
  const rel = relative(process.cwd(), file).replace(/\\/g, '/')
  text.split(/\r?\n/).forEach((line, i) => {
    const at = `${rel}:${i + 1}`
    if (/^\s*(\/\/|\*|\/\*)/.test(line)) return

    if (/(^|[^\w-])transition-all([^\w-]|$)/.test(line) || /transition(-property)?\s*:\s*all\b/.test(line)) {
      hard.push(`${at}  transition: all → 列出属性`)
    }
    for (const m of line.matchAll(/#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)/g)) {
      if (!isNeutralColor(m[0])) {
        hard.push(`${at}  core 出现非中性色 ${m[0]} —— 色值归 theme`)
        break
      }
    }
    const dur = line.match(/(?:transition|animation)[^;]*?(\d+(?:\.\d+)?)(m?s)/)
    if (dur) {
      const ms = dur[2] === 's' ? parseFloat(dur[1]) * 1000 : parseFloat(dur[1])
      if (ms > 300) soft.push(`${at}  时长 ${ms}ms > 300ms`)
    }
  })
}

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === 'dist') continue
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) walk(full)
    else if (/\.(tsx?|css)$/.test(entry)) check(full)
  }
}

walk(coreSrc)

if (soft.length) {
  console.warn(`[ui-rules] 提示 ${soft.length} 条（不阻断）`)
  for (const s of soft.slice(0, 20)) console.warn('  ' + s)
  if (soft.length > 20) console.warn(`  …另有 ${soft.length - 20} 条`)
}
if (hard.length) {
  console.error(`[ui-rules] 违规 ${hard.length} 条：`)
  for (const h of hard) console.error('  ' + h)
  process.exit(1)
}
console.log('[ui-rules] OK — core 零品牌色、无 transition: all')
