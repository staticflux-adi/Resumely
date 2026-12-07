import React from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Circle, ArrowRight } from 'lucide-react'
import { AtsChecklistItem } from '@/types/ats'

export default function ChecklistPanel({ items, resumeId }: { items: AtsChecklistItem[]; resumeId: string }) {
  const doneCount = items.filter((i) => i.done).length

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Improvement Checklist</h2>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{doneCount} / {items.length} complete</span>
      </div>
      <div className="mt-4 space-y-1">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-3 rounded-md px-2 py-2 hover:bg-slate-50 dark:hover:bg-slate-800/60"
          >
            <div className="flex items-center gap-2.5">
              {item.done ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-success-600" />
              ) : (
                <Circle className="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
              )}
              <span className={`text-sm ${item.done ? 'text-slate-400 line-through' : 'text-slate-700 dark:text-slate-200'}`}>
                {item.label}
              </span>
            </div>
            {!item.done && item.section && (
              <Link
                to={`/builder/${resumeId}?section=${item.section}`}
                className="inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400"
              >
                Fix <ArrowRight className="h-3 w-3" />
              </Link>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
