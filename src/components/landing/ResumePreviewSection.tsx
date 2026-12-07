import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle2 } from 'lucide-react'

const POINTS = [
  'Clean, recruiter-friendly layouts with clear hierarchy',
  'Switch templates in one click — your content stays put',
  'Export a crisp A4 or Letter PDF, ready to send',
]

export default function ResumePreviewSection() {
  return (
    <section id="preview" className="px-4 py-20 sm:px-6 lg:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <span className="eyebrow">Recruiter-ready layouts</span>
          <h2 className="section-heading mt-4 text-3xl sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">See how your resume will look</h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            Every template is built around how recruiters actually read: name and contact first, then experience,
            skills and education in a clear, scannable order.
          </p>
          <ul className="mt-7 space-y-3.5">
            {POINTS.map((p) => (
              <li key={p} className="flex items-start gap-3 text-slate-700 dark:text-slate-200">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600 dark:text-brand-400" aria-hidden />
                {p}
              </li>
            ))}
          </ul>
          <Link to="/templates" className="btn-primary mt-9 !px-6">
            Browse all templates
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          <div aria-hidden className="absolute inset-4 -z-10 rounded-[2rem] bg-gradient-to-br from-emerald-100 via-teal-50 to-amber-50 blur-2xl dark:from-emerald-500/10 dark:via-teal-500/5 dark:to-amber-400/5" />
          <div className="glass rounded-[2rem] p-4 sm:p-8">
            <img
              src="/images/resume-preview.png"
              alt="Three sample resumes fanned out, showing different template layouts"
              loading="lazy"
              decoding="async"
              width={864}
              height={564}
              className="mx-auto h-auto w-full max-w-[620px] drop-shadow-[0_24px_40px_rgba(15,23,42,0.18)]"
            />
          </div>
        </motion.div>
      </div>
    </section>
  )
}
