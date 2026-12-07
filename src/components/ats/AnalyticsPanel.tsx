import React from 'react'
import { AtsAnalytics } from '@/types/ats'

export default function AnalyticsPanel({ analytics }: { analytics: AtsAnalytics }) {
  const tiles: { label: string; value: string | number }[] = [
    { label: 'Word Count', value: analytics.wordCount },
    { label: 'Reading Time', value: `${analytics.readingTimeMin} min` },
    { label: 'Bullet Points', value: analytics.bulletCount },
    { label: 'Estimated Pages', value: analytics.pageEstimate },
    { label: 'Sections Filled', value: analytics.sectionCount },
    { label: 'Technical Skills', value: analytics.technicalSkillCount },
    { label: 'Soft Skills', value: analytics.softSkillCount },
    { label: 'Action Verbs Used', value: analytics.actionVerbCount },
    { label: 'Avg. Bullet Length', value: `${analytics.avgBulletLength} chars` },
    { label: 'Keyword Density', value: `${analytics.keywordDensity}%` },
    { label: 'Readability', value: `${analytics.readabilityScore}/100` },
    { label: 'Completion', value: `${analytics.completionPercent}%` },
  ]

  return (
    <div className="card p-6">
      <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Resume Analytics</h2>
      <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-md border border-slate-200 p-3.5 dark:border-slate-800">
            <p className="font-display text-xl font-semibold text-slate-900 dark:text-white">{t.value}</p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{t.label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
