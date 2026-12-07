import React from 'react'
import { AlertTriangle, AlertCircle, Info } from 'lucide-react'
import { AtsIssue } from '@/types/ats'

const SEVERITY_META: Record<AtsIssue['severity'], { icon: any; color: string; badge: string; label: string }> = {
  high: { icon: AlertTriangle, color: 'text-red-600', badge: 'bg-red-50 text-red-700 dark:bg-red-950/40', label: 'High Priority' },
  medium: { icon: AlertCircle, color: 'text-orange-600', badge: 'bg-orange-50 text-orange-700 dark:bg-orange-950/40', label: 'Medium' },
  low: { icon: Info, color: 'text-slate-500', badge: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300', label: 'Low' },
}

export default function IssuesList({ issues }: { issues: AtsIssue[] }) {
  if (issues.length === 0) {
    return (
      <div className="card p-6">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Issues Found</h2>
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">No issues detected — nice work.</p>
      </div>
    )
  }

  const ordered = [...issues].sort((a, b) => {
    const order = { high: 0, medium: 1, low: 2 }
    return order[a.severity] - order[b.severity]
  })

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Issues Found</h2>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{issues.length} total</span>
      </div>
      <div className="mt-4 space-y-3">
        {ordered.map((issue) => {
          const meta = SEVERITY_META[issue.severity]
          return (
            <div key={issue.id} className="flex gap-3 rounded-md border border-slate-200 p-3.5 dark:border-slate-800">
              <meta.icon className={`h-4 w-4 shrink-0 ${meta.color} mt-0.5`} />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{issue.title}</p>
                  <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${meta.badge}`}>{meta.label}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{issue.description}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
