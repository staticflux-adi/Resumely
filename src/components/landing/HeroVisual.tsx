import React, { useMemo } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { CheckCircle2, FileDown, Sparkles } from 'lucide-react'
import { CATALOG, getCatalogResume } from '@/data/templateCatalog'
import { analyzeResume } from '@/utils/ats/analyzeResume'
import TemplatePreview from '@/components/templates/TemplatePreview'

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]
const THUMB_IDS = ['frontend-developer', 'data-scientist', 'ui-ux-designer']

function findTemplate(id: string) {
  const tpl = CATALOG.find((t) => t.id === id)
  if (!tpl) throw new Error(`Missing template ${id}`)
  return tpl
}

/** Fades/rises in, then drifts gently. Motion is skipped for users who prefer reduced motion. */
function Floating({ children, className, delay = 0, amplitude = 8, duration = 6 }: {
  children: React.ReactNode
  className: string
  delay?: number
  amplitude?: number
  duration?: number
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, delay: 0.45 + delay, ease: EASE }}
    >
      <motion.div
        animate={reduce || amplitude === 0 ? undefined : { y: [0, -amplitude, 0] }}
        transition={{ duration, repeat: Infinity, ease: 'easeInOut', delay }}
      >
        {children}
      </motion.div>
    </motion.div>
  )
}

function MiniRing({ score }: { score: number }) {
  const r = 22
  const c = 2 * Math.PI * r
  return (
    <div className="relative h-14 w-14 shrink-0">
      <svg viewBox="0 0 56 56" className="-rotate-90">
        <circle cx="28" cy="28" r={r} fill="none" strokeWidth="5" className="stroke-slate-200 dark:stroke-slate-700" />
        <circle
          cx="28" cy="28" r={r} fill="none" strokeWidth="5" strokeLinecap="round"
          className="stroke-brand-600 dark:stroke-brand-400"
          strokeDasharray={c} strokeDashoffset={c - (score / 100) * c}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-display text-sm font-semibold text-slate-900 dark:text-white">{score}</span>
    </div>
  )
}

export default function HeroVisual() {
  const base = useMemo(() => getCatalogResume(findTemplate('product-manager')), [])
  const analysis = useMemo(() => analyzeResume(base), [base])
  const thumbs = useMemo(() => THUMB_IDS.map((id) => getCatalogResume(findTemplate(id))), [])

  return (
    <div className="relative mx-auto w-full max-w-[560px] pb-10 pt-4">
      {/* Main resume preview — a real template render with sample content */}
      <motion.div
        initial={{ opacity: 0, y: 28, rotate: 0 }}
        animate={{ opacity: 1, y: 0, rotate: -1.2 }}
        transition={{ duration: 0.8, delay: 0.15, ease: EASE }}
        className="mx-auto w-[88%] sm:w-[80%]"
      >
        <div className="overflow-hidden rounded-2xl bg-white shadow-float ring-1 ring-slate-900/5 dark:ring-white/10">
          <TemplatePreview resume={base} />
        </div>
      </motion.div>

      <Floating className="absolute left-0 top-20 z-20 sm:-left-10" delay={0.1} duration={6.5}>
        <div aria-hidden className="glass flex items-center gap-3 rounded-2xl p-3 pr-4">
          <MiniRing score={analysis.overallScore} />
          <div>
            <p className="text-xs font-semibold text-slate-900 dark:text-white">ATS score</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">{analysis.rating}</p>
          </div>
        </div>
      </Floating>

      <Floating className="absolute -top-1 right-6 z-20 hidden sm:block" delay={0.5} amplitude={5} duration={5.5}>
        <span aria-hidden className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-900 shadow-soft ring-1 ring-amber-200/70 dark:bg-amber-400/15 dark:text-amber-200 dark:ring-amber-300/20">
          <FileDown className="h-3.5 w-3.5" /> A4 &amp; Letter PDF
        </span>
      </Floating>

      <Floating className="absolute bottom-6 left-0 z-20 hidden sm:block sm:-left-8" delay={0.8} amplitude={6} duration={7.5}>
        <div aria-hidden className="glass flex items-center gap-3 rounded-2xl p-3 pr-4">
          <div className="flex">
            {thumbs.map((t, i) => (
              <div key={t.id} className="w-11 overflow-hidden rounded-md shadow-sm ring-1 ring-slate-900/10" style={{ marginLeft: i === 0 ? 0 : -14, transform: `rotate(${(i - 1) * 5}deg)` }}>
                <TemplatePreview resume={t} />
              </div>
            ))}
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-900 dark:text-white">{CATALOG.length} templates</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">for every role</p>
          </div>
        </div>
      </Floating>

      <Floating className="absolute -bottom-2 right-0 z-20 w-52 sm:-right-6 sm:w-56" delay={1.1} amplitude={7} duration={6}>
        <div aria-hidden className="glass rounded-2xl p-3.5">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-brand-700 dark:text-brand-300">
            <Sparkles className="h-3 w-3" /> AI Writer
          </p>
          <p className="mt-2 text-xs leading-snug text-slate-700 dark:text-slate-200">Led a team of 4 engineers to ship a redesigned checkout flow.</p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {['Improve', 'Shorten', 'Fix Grammar'].map((label) => (
              <span key={label} className="rounded-md bg-brand-50 px-2 py-0.5 text-[10px] font-medium text-brand-700 dark:bg-brand-400/10 dark:text-brand-300">{label}</span>
            ))}
          </div>
        </div>
      </Floating>

      <Floating className="absolute right-4 top-[68%] z-10 hidden sm:block" delay={0.6} amplitude={4} duration={5}>
        <span aria-hidden className="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white shadow-card">
          <CheckCircle2 className="h-3.5 w-3.5" /> ATS-friendly
        </span>
      </Floating>
    </div>
  )
}
