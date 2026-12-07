import React from 'react'
import { motion, type Variants } from 'framer-motion'
import { Sparkles, ShieldCheck, LayoutTemplate, Move, Gauge, Lightbulb, FileUp, Eye } from 'lucide-react'

const FEATURES = [
  { icon: Sparkles, title: 'AI Resume Writer', desc: 'Generate summaries, bullet points and project descriptions from a single sentence — in seconds.', tint: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300' },
  { icon: ShieldCheck, title: 'ATS Optimized', desc: 'Create resumes that parse cleanly in Applicant Tracking Systems, with a score to prove it.', tint: 'bg-teal-100 text-teal-700 dark:bg-teal-400/10 dark:text-teal-300' },
  { icon: LayoutTemplate, title: 'Professional Templates', desc: '37 role-specific templates, from frontend developers to teachers, each with realistic sample content.', tint: 'bg-amber-100 text-amber-800 dark:bg-amber-400/10 dark:text-amber-300' },
  { icon: Move, title: 'Drag and Drop Editor', desc: 'Rearrange sections and entries effortlessly — the layout follows instantly.', tint: 'bg-orange-100 text-orange-700 dark:bg-orange-400/10 dark:text-orange-300' },
  { icon: Gauge, title: 'Real-Time Resume Score', desc: 'See how complete and ATS-ready your resume is, updating live as you type.', tint: 'bg-teal-100 text-teal-700 dark:bg-teal-400/10 dark:text-teal-300' },
  { icon: Lightbulb, title: 'AI Suggestions', desc: 'Stronger verbs, tighter phrasing and missing keywords — each one yours to accept or reject.', tint: 'bg-amber-100 text-amber-800 dark:bg-amber-400/10 dark:text-amber-300' },
  { icon: FileUp, title: 'Resume Import', desc: 'Bring a saved resume file back in and keep improving it where you left off.', tint: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300' },
  { icon: Eye, title: 'Live Preview', desc: 'Watch your resume update side by side as you edit, with zoom and page navigation.', tint: 'bg-orange-100 text-orange-700 dark:bg-orange-400/10 dark:text-orange-300' },
]

const container: Variants = { hidden: {}, visible: { transition: { staggerChildren: 0.06 } } }
const card: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
}

export default function Features() {
  return (
    <section id="features" className="px-4 py-20 sm:px-6 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <span className="eyebrow">Everything in one place</span>
          <h2 className="section-heading mt-4 text-3xl sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">Build a better resume, faster</h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            Writing help, templates, scoring and export — one focused workspace that runs in your browser.
          </p>
        </div>

        <motion.ul
          variants={container}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {FEATURES.map((f) => (
            <motion.li
              key={f.title}
              variants={card}
              whileHover={{ y: -4 }}
              className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/70 p-6 shadow-soft backdrop-blur transition-shadow hover:shadow-card dark:border-white/10 dark:bg-white/5"
            >
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${f.tint}`}>
                <f.icon className="h-5 w-5" aria-hidden />
              </span>
              <h3 className="mt-5 font-display text-lg font-semibold text-slate-900 dark:text-white">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{f.desc}</p>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  )
}
