import React from 'react'
import { Lightbulb } from 'lucide-react'
import { AtsRecommendation } from '@/types/ats'

export default function RecommendationsList({ recommendations }: { recommendations: AtsRecommendation[] }) {
  return (
    <div className="card p-6">
      <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Recommendations</h2>
      {recommendations.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Nothing to recommend right now — your resume covers the basics well.</p>
      ) : (
        <div className="mt-4 space-y-3">
          {recommendations.map((r) => (
            <div key={r.id} className="flex gap-3 rounded-md border border-slate-200 p-3.5 dark:border-slate-800">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{r.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{r.why}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
