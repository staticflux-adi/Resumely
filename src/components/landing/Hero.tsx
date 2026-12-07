import React from 'react'
import { Link } from 'react-router-dom'
import { motion, type Variants } from 'framer-motion'
import { ArrowRight, CheckCircle2, Eye, FileDown, Move, ShieldCheck, Sparkles } from 'lucide-react'
import { CATALOG } from '@/data/templateCatalog'
import { TEMPLATE_META } from '@/data/templateMeta'
import HeroVisual from './HeroVisual'

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

const container: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
}
const item: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
}

const TRUST = ['Free to use', 'No account needed', 'Data stays in your browser']
const HIGHLIGHTS = [
  { icon: Sparkles, label: 'AI Writer' },
  { icon: Move, label: 'Drag & drop' },
  { icon: Eye, label: 'Live preview' },
  { icon: FileDown, label: 'PDF export' },
]

/** Soft layered backdrop: gradient wash, mesh, blurred blobs, drifting shapes and film grain. */
function HeroBackground() {
  return (
    <div aria-hidden className="noise pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-gradient-to-b from-white via-slate-50 to-slate-100 dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
      <div
        className="absolute inset-0 opacity-70 dark:opacity-40"
        style={{
          backgroundImage:
            'radial-gradient(40% 50% at 12% 18%, rgba(16,185,129,0.14), transparent 70%), radial-gradient(35% 45% at 88% 12%, rgba(20,184,166,0.12), transparent 70%), radial-gradient(40% 40% at 70% 90%, rgba(251,191,36,0.10), transparent 70%)',
        }}
      />
      <div className="absolute -left-24 top-24 h-80 w-80 rounded-full bg-emerald-300/30 blur-3xl dark:bg-emerald-500/10" />
      <div className="absolute right-[-6rem] top-1/3 h-96 w-96 rounded-full bg-teal-300/25 blur-3xl dark:bg-teal-500/10" />
      <div className="absolute bottom-[-5rem] left-1/3 h-72 w-72 rounded-full bg-orange-200/30 blur-3xl dark:bg-orange-400/5" />

      <div className="absolute left-[8%] top-[22%] hidden h-14 w-14 rotate-12 rounded-2xl border border-emerald-600/15 bg-white/30 backdrop-blur-sm motion-safe:animate-drift lg:block dark:border-white/10 dark:bg-white/5" />
      <div className="absolute bottom-[14%] left-[44%] hidden h-5 w-5 rounded-full bg-coral-400/40 motion-safe:animate-drift-reverse lg:block" />
      <div className="absolute right-[10%] top-[16%] hidden h-8 w-8 rounded-full border border-amber-500/30 motion-safe:animate-drift-slow lg:block" />
      <div className="absolute bottom-[24%] right-[4%] hidden h-10 w-10 -rotate-6 rounded-xl border border-teal-600/15 bg-white/20 motion-safe:animate-drift-reverse lg:block dark:border-white/10" />
    </div>
  )
}

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden px-4 pb-20 pt-32 sm:px-6 lg:pb-28 lg:pt-40">
      <HeroBackground />

      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10">
        <motion.div variants={container} initial="hidden" animate="visible">
          <motion.div variants={item}>
            <span className="eyebrow">
              <Sparkles className="h-3.5 w-3.5" aria-hidden /> Free resume builder with AI writing help
            </span>
          </motion.div>

          <motion.h1
            variants={item}
            className="section-heading mt-6 text-[2.6rem] leading-[1.06] sm:text-6xl lg:text-[4.1rem]"
          >
            Build a Resume That Gets You Hired
          </motion.h1>

          <motion.p variants={item} className="mt-6 max-w-lg text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            Pick a role-ready template, polish the wording with built-in writing tools, check your ATS score, and
            export a clean PDF — all in your browser.
          </motion.p>

          <motion.div variants={item} className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link to="/dashboard" className="btn-primary !px-7 !py-4 text-base">
              Create my resume <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link to="/templates" className="btn-secondary !px-7 !py-4 text-base">
              Browse templates
            </Link>
          </motion.div>

          <motion.ul variants={item} className="mt-7 flex flex-wrap gap-x-6 gap-y-2.5" aria-label="Why people use Resumely">
            {TRUST.map((t, i) => (
              <li key={t} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                {i === 2 ? (
                  <ShieldCheck className="h-4 w-4 text-brand-600 dark:text-brand-400" aria-hidden />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-brand-600 dark:text-brand-400" aria-hidden />
                )}
                {t}
              </li>
            ))}
          </motion.ul>

          <motion.dl variants={item} className="mt-10 grid max-w-md grid-cols-3 divide-x divide-slate-200 rounded-2xl border border-slate-200/80 bg-white/60 py-4 backdrop-blur dark:divide-white/10 dark:border-white/10 dark:bg-white/5">
            {[
              { value: String(CATALOG.length), label: 'role templates' },
              { value: String(TEMPLATE_META.length), label: 'layout styles' },
              { value: '12', label: 'ATS checks' },
            ].map((s) => (
              <div key={s.label} className="px-4 text-center">
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-display text-2xl font-semibold text-slate-900 dark:text-white">{s.value}</dd>
                <dd className="text-xs text-slate-500 dark:text-slate-400" aria-hidden>{s.label}</dd>
              </div>
            ))}
          </motion.dl>

          <motion.ul variants={item} className="mt-6 flex flex-wrap gap-2" aria-label="Feature highlights">
            {HIGHLIGHTS.map(({ icon: Icon, label }) => (
              <li key={label} className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/70 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
                <Icon className="h-3.5 w-3.5 text-accent-500" aria-hidden />
                {label}
              </li>
            ))}
          </motion.ul>
        </motion.div>

        <HeroVisual />
      </div>
    </section>
  )
}
