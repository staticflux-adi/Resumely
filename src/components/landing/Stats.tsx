import React from 'react'
import { TASKS } from '@/services/ai'

const STATS = [
  { value: String(TASKS.length), label: 'AI writing tools' },
  { value: '12', label: 'ATS score checks' },
  { value: 'A4 + Letter', label: 'PDF export sizes' },
  { value: '100%', label: 'Free, stored in your browser' },
]

export default function Stats() {
  return (
    <section className="px-4 py-16 sm:px-6" aria-label="Resumely at a glance">
      <dl className="glass mx-auto grid max-w-6xl grid-cols-2 gap-y-8 rounded-3xl px-4 py-10 md:grid-cols-4 md:divide-x md:divide-slate-200/80 dark:md:divide-white/10">
        {STATS.map((s) => (
          <div key={s.label} className="px-6 text-center">
            <dd className="font-display text-3xl font-semibold text-slate-900 sm:text-4xl dark:text-white">{s.value}</dd>
            <dt className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">{s.label}</dt>
          </div>
        ))}
      </dl>
    </section>
  )
}
