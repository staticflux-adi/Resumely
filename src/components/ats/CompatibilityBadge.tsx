import React from 'react'
import { ShieldCheck, ShieldAlert, ShieldX } from 'lucide-react'
import { AtsCompatibility } from '@/types/ats'

const META: Record<AtsCompatibility['level'], { icon: any; badge: string; iconColor: string }> = {
  'High Chance': { icon: ShieldCheck, badge: 'bg-success-50 text-success-700 dark:bg-success-950/40', iconColor: 'text-success-600' },
  'Medium Chance': { icon: ShieldAlert, badge: 'bg-orange-50 text-orange-700 dark:bg-orange-950/40', iconColor: 'text-orange-600' },
  'Low Chance': { icon: ShieldX, badge: 'bg-red-50 text-red-700 dark:bg-red-950/40', iconColor: 'text-red-600' },
}

export default function CompatibilityBadge({ compatibility }: { compatibility: AtsCompatibility }) {
  const meta = META[compatibility.level]
  return (
    <div className="card p-6">
      <div className="flex items-start gap-3">
        <meta.icon className={`h-6 w-6 shrink-0 ${meta.iconColor}`} />
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">ATS Compatibility</h2>
            <span className={`rounded px-2 py-0.5 text-xs font-semibold ${meta.badge}`}>{compatibility.level}</span>
          </div>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">{compatibility.explanation}</p>
        </div>
      </div>
    </div>
  )
}
