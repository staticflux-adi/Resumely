import React from 'react'
import { motion, type Variants } from 'framer-motion'
import { Quote } from 'lucide-react'

const TESTIMONIALS = [
  { quote: 'I built a resume that actually looked like it came from a design studio. Landed three interviews in a week.', name: 'Priya Sharma', role: 'Product Designer' },
  { quote: 'The drag-and-drop reordering saved me so much time reorganizing my experience for different roles.', name: 'Daniel Cho', role: 'Software Engineer' },
  { quote: 'Clean, fast, and the PDF export quality is genuinely better than tools I paid for.', name: 'Amara Okafor', role: 'Marketing Manager' },
]

const container: Variants = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } }
const card: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
}

export default function Testimonials() {
  return (
    <section id="testimonials" className="px-4 py-20 sm:px-6 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <span className="eyebrow">Kind words</span>
          <h2 className="section-heading mt-4 text-3xl sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">Loved by job seekers everywhere</h2>
        </div>
        <motion.ul
          variants={container}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          className="mt-12 grid gap-6 md:grid-cols-3"
        >
          {TESTIMONIALS.map((t) => (
            <motion.li key={t.name} variants={card} className="rounded-2xl border border-slate-200/80 bg-white/70 p-7 shadow-soft backdrop-blur dark:border-white/10 dark:bg-white/5">
              <figure className="flex h-full flex-col">
                <Quote className="h-7 w-7 text-amber-500" aria-hidden />
                <blockquote className="mt-4 flex-1 text-base leading-relaxed text-slate-700 dark:text-slate-200">“{t.quote}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 font-display text-sm font-semibold text-brand-700 dark:bg-brand-400/15 dark:text-brand-300">
                    {t.name.split(' ').map((n) => n[0]).join('')}
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-slate-900 dark:text-white">{t.name}</span>
                    <span className="block text-sm text-slate-500 dark:text-slate-400">{t.role}</span>
                  </span>
                </figcaption>
              </figure>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  )
}
