import React from 'react'
import { Link } from 'react-router-dom'
import { motion, type Variants } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { CATALOG, getCatalogResume } from '@/data/templateCatalog'
import TemplatePreview from '@/components/templates/TemplatePreview'

const FEATURED = ['frontend-developer', 'data-scientist', 'ui-ux-designer', 'product-manager', 'cyber-security', 'teacher']

const container: Variants = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }
const card: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
}

export default function TemplatesShowcase() {
  const picks = FEATURED.map((id) => CATALOG.find((t) => t.id === id)).filter((t): t is NonNullable<typeof t> => !!t)

  return (
    <section id="templates" className="border-y border-slate-200/70 bg-white/50 px-4 py-20 sm:px-6 lg:py-28 dark:border-white/5 dark:bg-slate-900/40">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <span className="eyebrow">Templates</span>
            <h2 className="section-heading mt-4 text-3xl sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">Built for the role you want</h2>
            <p className="mt-4 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              {CATALOG.length} templates across engineering, data, design, business and more — every preview is the real template with sample content.
            </p>
          </div>
          <Link to="/templates" className="btn-secondary shrink-0">
            View all templates <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>

        <motion.ul
          variants={container}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {picks.map((tpl) => (
            <motion.li key={tpl.id} variants={card} whileHover={{ y: -5 }}>
              <Link
                to="/templates"
                className="group block overflow-hidden rounded-2xl border border-slate-200/80 bg-white/70 p-3 shadow-soft backdrop-blur transition-shadow hover:shadow-float dark:border-white/10 dark:bg-white/5"
                aria-label={`${tpl.name} — ${tpl.category} template`}
              >
                <div className="overflow-hidden rounded-xl ring-1 ring-slate-900/5 dark:ring-white/10">
                  <TemplatePreview resume={getCatalogResume(tpl)} />
                </div>
                <div className="flex items-center justify-between px-1.5 pb-1 pt-4">
                  <div>
                    <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">{tpl.name}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{tpl.category}</p>
                  </div>
                  <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-400/10 dark:text-brand-300">
                    ATS {tpl.atsScore}
                  </span>
                </div>
              </Link>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  )
}
