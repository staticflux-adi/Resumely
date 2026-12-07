import React from 'react'
import { AtsSectionScore } from '@/types/ats'

const STATUS_STYLES: Record<AtsSectionScore['status'], { bar: string; badge: string; text: string }> = {
  excellent: { bar: 'bg-success-600', badge: 'bg-success-50 text-success-700 dark:bg-success-950/40', text: 'Excellent' },
  good: { bar: 'bg-brand-600', badge: 'bg-brand-50 text-brand-700 dark:bg-brand-950/40', text: 'Good' },
  average: { bar: 'bg-orange-500', badge: 'bg-orange-50 text-orange-700 dark:bg-orange-950/40', text: 'Average' },
  poor: { bar: 'bg-red-500', badge: 'bg-red-50 text-red-700 dark:bg-red-950/40', text: 'Needs Work' },
}

export default function SectionBreakdown({ sections }: { sections: AtsSectionScore[] }) {
  return (
    <div className="card p-6">
      <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Score Breakdown</h2>
      <div className="mt-5 space-y-5">
        {sections.map((s) => {
          const style = STATUS_STYLES[s.status]
          return (
            <div key={s.key}>
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{s.label}</p>
                <div className="flex items-center gap-2">
                  <span className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${style.badge}`}>{style.text}</span>
                  <span className="w-8 text-right text-sm font-semibold text-slate-600 dark:text-slate-300">{s.score}</span>
                </div>
              </div>
              <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800">
                <div className={`h-1.5 rounded-full ${style.bar}`} style={{ width: `${s.score}%` }} />
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{s.recommendation}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
