import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Plus } from 'lucide-react'

const FAQS = [
  {
    q: 'Is Resumely really free?',
    a: 'Yes. Every template, customization option, and PDF export is free with no hidden limits or watermarks.',
  },
  {
    q: 'Do I need to create an account?',
    a: 'No sign-up required. Your resumes are saved securely in your browser via localStorage.',
  },
  {
    q: 'Will my data be uploaded anywhere?',
    a: 'No. Resumely runs entirely in your browser with no backend — your data never leaves your device.',
  },
  {
    q: 'Can I export more than one resume?',
    a: 'Yes, you can create and manage unlimited resumes from your dashboard, each with its own template and theme.',
  },
  {
    q: 'Are the templates ATS-friendly?',
    a: 'The Classic ATS template is built specifically for clean parsing. Other templates are optimized for human readers.',
  },
  {
    q: 'Is the AI writer powered by a language model?',
    a: 'Out of the box it runs on-device with a rule-based writer that only uses what you tell it — no data leaves your browser. If you run your own AI proxy, set VITE_AI_ENDPOINT and the same panels will use your language model instead.',
  },
  {
    q: 'What does the ATS Score check?',
    a: 'It scans your resume for formatting, keyword coverage, measurable results, and completeness, then gives you a breakdown and specific fixes — all computed locally in your browser.',
  },
]

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <section id="faq" className="px-4 py-20 sm:px-6 lg:py-28">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <span className="eyebrow">FAQ</span>
          <h2 className="section-heading mt-4 text-3xl sm:text-4xl lg:text-[2.75rem] lg:leading-[1.1]">Frequently asked questions</h2>
        </div>

        <div className="mt-12 space-y-3">
          {FAQS.map((f, i) => {
            const isOpen = openIndex === i
            return (
              <div
                key={f.q}
                className={`overflow-hidden rounded-2xl border bg-white/70 backdrop-blur transition-colors dark:bg-white/5 ${
                  isOpen ? 'border-brand-300 shadow-card dark:border-brand-400/40' : 'border-slate-200/80 shadow-soft dark:border-white/10'
                }`}
              >
                <h3>
                  <button
                    id={`faq-trigger-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${i}`}
                    onClick={() => setOpenIndex(isOpen ? null : i)}
                    className="flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left sm:px-6 sm:py-5"
                  >
                    <span className="font-medium text-slate-900 dark:text-white">{f.q}</span>
                    <motion.span
                      aria-hidden
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: 0.25 }}
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                        isOpen ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                      }`}
                    >
                      <Plus className="h-4 w-4" />
                    </motion.span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-panel-${i}`}
                      role="region"
                      aria-labelledby={`faq-trigger-${i}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-5 text-[15px] leading-relaxed text-slate-600 sm:px-6 dark:text-slate-300">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
