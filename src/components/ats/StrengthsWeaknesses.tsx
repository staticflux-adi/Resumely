import React from 'react'
import { ThumbsUp, ThumbsDown } from 'lucide-react'

export default function StrengthsWeaknesses({ strengths, weaknesses }: { strengths: string[]; weaknesses: string[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <div className="card p-6">
        <div className="flex items-center gap-2">
          <ThumbsUp className="h-4 w-4 text-success-600" />
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">Strengths</h2>
        </div>
        {strengths.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Keep building your resume to surface strengths here.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {strengths.map((s) => (
              <li key={s} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-success-600" />
                {s}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card p-6">
        <div className="flex items-center gap-2">
          <ThumbsDown className="h-4 w-4 text-red-500" />
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">Weaknesses</h2>
        </div>
        {weaknesses.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">No significant weaknesses detected.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {weaknesses.map((w) => (
              <li key={w} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                {w}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
