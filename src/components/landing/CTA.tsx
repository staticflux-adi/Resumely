import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

export default function CTA() {
  return (
    <section className="px-4 pb-20 sm:px-6 lg:pb-28">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="noise relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-700 via-brand-800 to-teal-900 px-6 py-16 text-center sm:px-12 sm:py-20"
      >
        <div aria-hidden className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-emerald-400/20 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-20 -right-10 h-72 w-72 rounded-full bg-amber-300/10 blur-3xl" />
        <div className="relative">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Ready to build your resume?
          </h2>
          <p className="mx-auto mt-4 max-w-md text-lg text-emerald-50/80">
            It takes less than 10 minutes. No credit card, no account, no catch.
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 font-semibold text-brand-800 shadow-card transition-all hover:-translate-y-px hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40"
            >
              Start building free <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              to="/templates"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-7 py-4 font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/30"
            >
              Browse templates
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
