import React, { useState } from 'react'
import { Lightbulb } from 'lucide-react'
import { Resume, ResumeData } from '@/types/resume'
import { AiContext, AiTask, TASKS } from '@/services/ai'
import { applyAiResult } from '@/utils/applyAiResult'
import { useToast } from '@/components/ui/Toast'
import { SectionHeader } from '@/components/builder/sections/shared'
import AiGeneratorCard from './AiGeneratorCard'

interface Props {
  resume: Resume
  onChange: (data: ResumeData) => void
}

const TIPS = [
  { title: 'Lead with your strongest points', body: 'Recruiters often skim a resume in seconds, so put your most relevant experience and skills near the top.' },
  { title: 'Fill every [bracket]', body: 'Generated drafts mark details only you know — numbers, outcomes and names. Replace each one with something true before you apply.' },
  { title: 'Match the job post', body: 'Reuse the exact tools and terms from the job description where they honestly describe your experience.' },
]

export default function AiWriterSection({ resume, onChange }: Props) {
  const { showToast } = useToast()
  const [task, setTask] = useState<AiTask>('summary')
  const [targetId, setTargetId] = useState('new')
  const { data } = resume

  const context: AiContext = {
    name: `${data.personal.firstName} ${data.personal.lastName}`.trim(),
    title: data.personal.title,
    skills: data.technicalSkills.map((s) => s.name).filter(Boolean),
  }

  const needsTarget = task === 'experience' || task === 'internship' || task === 'project'
  const copyOnly = task === 'coverLetter' || task === 'interview'

  const insert = (items: string[]) => {
    const { data: next, message } = applyAiResult(data, task, items, { targetId })
    onChange(next)
    showToast(message)
  }

  const insertLabels: Partial<Record<AiTask, string>> = {
    summary: 'Use as summary',
    project: 'Use as description',
    skills: 'Add to skills',
    interests: 'Add to interests',
    languages: 'Add to languages',
    achievement: 'Add to achievements',
  }

  return (
    <div>
      <SectionHeader title="AI Writer" description="Describe what you did in plain words — get ATS-friendly wording you can edit before it touches your resume." />

      <div className="space-y-4">
        {(['Resume content', 'Career tools'] as const).map((group) => (
          <div key={group}>
            <p className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">{group}</p>
            <div className="flex flex-wrap gap-2">
              {TASKS.filter((t) => t.group === group).map((t) => (
                <button
                  key={t.id}
                  onClick={() => { setTask(t.id); setTargetId('new') }}
                  className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                    task === t.id
                      ? 'border-transparent bg-brand-600 text-white'
                      : 'border-slate-300 text-slate-600 hover:border-slate-400 dark:border-slate-700 dark:text-slate-300'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {needsTarget && (
        <div className="mt-5">
          <label className="label" htmlFor="ai-target">Add to</label>
          <select id="ai-target" className="input max-w-sm" value={targetId} onChange={(e) => setTargetId(e.target.value)}>
            <option value="new">{task === 'project' ? 'A new project' : 'A new experience entry'}</option>
            {task === 'project'
              ? data.projects.map((p) => <option key={p.id} value={p.id}>{p.name || 'Untitled project'}</option>)
              : data.experience.map((e) => <option key={e.id} value={e.id}>{[e.jobTitle, e.company].filter(Boolean).join(' · ') || 'Untitled role'}</option>)}
          </select>
        </div>
      )}
      {task === 'summary' && data.summary.trim() && (
        <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">Using the result replaces your current summary.</p>
      )}

      <div className="mt-5">
        <AiGeneratorCard
          key={task}
          task={task}
          context={context}
          insertLabel={copyOnly ? undefined : insertLabels[task] ?? 'Add to resume'}
          onInsert={copyOnly ? undefined : insert}
        />
      </div>

      <div className="mt-8 rounded-xl bg-gradient-to-br from-emerald-500 via-teal-500 to-amber-400 p-px">
        <div className="rounded-[11px] bg-white p-5 dark:bg-slate-900">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-brand-600 dark:text-brand-400" />
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">Writing tips</h3>
          </div>
          <ul className="mt-3 space-y-3">
            {TIPS.map((t) => (
              <li key={t.title} className="text-sm">
                <p className="font-semibold text-slate-800 dark:text-slate-100">{t.title}</p>
                <p className="mt-0.5 text-slate-500 dark:text-slate-400">{t.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
