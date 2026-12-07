import React, { useState } from 'react'
import { Resume } from '@/types/resume'
import { useJobMatch } from '@/hooks/useAtsAnalysis'
import ScoreRing from './ScoreRing'
import { Briefcase } from 'lucide-react'

export default function JobMatchPanel({ resume }: { resume: Resume }) {
  const [draft, setDraft] = useState('')
  const [submitted, setSubmitted] = useState('')
  const result = useJobMatch(resume, submitted)

  return (
    <div className="card p-6">
      <div className="flex items-center gap-2">
        <Briefcase className="h-4 w-4 text-brand-600 dark:text-brand-400" />
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Job Description Match</h2>
      </div>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Paste a job posting to see how well your resume aligns with it.
      </p>

      <textarea
        className="input mt-4 min-h-[120px] resize-y"
        placeholder="Paste the job description here..."
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
      />
      <button className="btn-primary mt-3 !py-2" onClick={() => setSubmitted(draft)} disabled={!draft.trim()}>
        Analyze Match
      </button>

      {result && submitted && (
        <div className="mt-6 grid gap-6 sm:grid-cols-[auto_1fr]">
          <ScoreRing score={result.matchPercent} size={110} strokeWidth={8} label="Match" />
          <div className="space-y-4">
            {result.matchedSkills.length > 0 && (
              <div>
                <p className="mb-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">Matched skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {result.matchedSkills.map((s) => (
                    <span key={s} className="rounded-full bg-success-50 px-2.5 py-1 text-xs font-medium text-success-700 dark:bg-success-950/40">{s}</span>
                  ))}
                </div>
              </div>
            )}
            {result.missingSkills.length > 0 && (
              <div>
                <p className="mb-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">Missing skills</p>
                <div className="flex flex-wrap gap-1.5">
                  {result.missingSkills.slice(0, 16).map((s) => (
                    <span key={s} className="rounded-full border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 dark:border-red-900 dark:text-red-400">{s}</span>
                  ))}
                </div>
              </div>
            )}
            {result.recommendedImprovements.length > 0 && (
              <div>
                <p className="mb-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">Recommended improvements</p>
                <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-300">
                  {result.recommendedImprovements.map((r, i) => (
                    <li key={i}>— {r}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
