import React, { useState } from 'react'
import { Sparkles, Check, X } from 'lucide-react'
import { AiSuggestion } from '@/types/ats'

interface Props {
  suggestions: AiSuggestion[]
  onAccept: (suggestion: AiSuggestion) => void
}

export default function AiImproverPanel({ suggestions, onAccept }: Props) {
  const [dismissed, setDismissed] = useState<Set<string>>(new Set())
  const visible = suggestions.filter((s) => !dismissed.has(s.id))

  const reject = (id: string) => setDismissed((prev) => new Set(prev).add(id))

  return (
    <div className="card p-6">
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-brand-600 dark:text-brand-400" />
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">AI Improvements</h2>
      </div>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Wording-only suggestions — stronger verbs, tighter phrasing. Nothing is added or changed until you accept it;
        no facts, numbers, or claims are ever invented.
      </p>

      {visible.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
          {suggestions.length === 0 ? 'No wording improvements to suggest right now.' : 'All suggestions reviewed.'}
        </p>
      ) : (
        <div className="mt-4 space-y-3">
          {visible.map((s) => (
            <div key={s.id} className="rounded-md border border-slate-200 p-4 dark:border-slate-800">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{s.label}</p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{s.reason}</p>
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <button
                    onClick={() => onAccept(s)}
                    className="inline-flex items-center gap-1 rounded-md bg-success-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-success-700"
                  >
                    <Check className="h-3.5 w-3.5" /> Accept
                  </button>
                  <button
                    onClick={() => reject(s.id)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <X className="h-3.5 w-3.5" /> Reject
                  </button>
                </div>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <div className="rounded bg-red-50 p-2.5 text-xs text-slate-600 line-through dark:bg-red-950/20 dark:text-slate-400">
                  {s.before}
                </div>
                <div className="rounded bg-success-50 p-2.5 text-xs text-slate-700 dark:bg-success-950/20 dark:text-slate-200">
                  {s.after}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
