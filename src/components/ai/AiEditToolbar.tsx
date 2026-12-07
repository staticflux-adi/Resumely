import React, { useState } from 'react'
import { Briefcase, Maximize2, Minimize2, RefreshCw, ShieldCheck, Sparkles, SpellCheck } from 'lucide-react'
import { AiEditAction, AiTone, EDIT_ACTIONS, TONES, editContent } from '@/services/ai'
import AiChip from './AiChip'
import GeneratingPill from './GeneratingPill'

const ICONS: Record<AiEditAction, React.ComponentType<{ className?: string }>> = {
  rewrite: RefreshCw,
  improve: Sparkles,
  shorten: Minimize2,
  expand: Maximize2,
  grammar: SpellCheck,
  ats: ShieldCheck,
  professional: Briefcase,
}

interface Suggestion {
  action: AiEditAction
  text: string
}

/** One-click rewrite tools for any piece of text. Suggestions are previewed and never applied automatically. */
export default function AiEditToolbar({ value, onApply }: { value: string; onApply: (text: string) => void }) {
  const [tone, setTone] = useState<AiTone>('professional')
  const [busy, setBusy] = useState<AiEditAction | null>(null)
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null)
  const [notice, setNotice] = useState('')

  const run = async (action: AiEditAction) => {
    setNotice('')
    setSuggestion(null)
    if (!value.trim()) {
      setNotice('Write something first, then use these tools to refine it.')
      return
    }
    setBusy(action)
    try {
      const text = await editContent(value, action, tone)
      if (text.trim() === value.trim()) setNotice('No changes suggested — this already reads well for that goal.')
      else setSuggestion({ action, text })
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="mt-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <AiChip />
        {EDIT_ACTIONS.map(({ id, label }) => {
          const Icon = ICONS[id]
          return (
            <button
              key={id}
              type="button"
              onClick={() => run(id)}
              disabled={busy !== null}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-brand-300 hover:text-brand-700 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:border-brand-500"
            >
              <Icon className="h-3 w-3" />
              {label}
            </button>
          )
        })}
        <select
          aria-label="Tone for rewrite"
          className="rounded-md border border-slate-200 bg-white px-1.5 py-1 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
          value={tone}
          onChange={(e) => setTone(e.target.value as AiTone)}
        >
          {TONES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
        </select>
      </div>

      {busy && <div className="mt-2"><GeneratingPill /></div>}
      {notice && <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{notice}</p>}

      {suggestion && (
        <div className="mt-2 rounded-lg border border-brand-200 bg-brand-50/50 p-3 dark:border-brand-800 dark:bg-brand-950/20">
          <p className="mb-1.5 text-xs font-semibold text-brand-700 dark:text-brand-300">
            Suggestion — {EDIT_ACTIONS.find((a) => a.id === suggestion.action)?.label} (editable)
          </p>
          <textarea
            className="input min-h-[72px] resize-y text-sm"
            value={suggestion.text}
            onChange={(e) => setSuggestion({ ...suggestion, text: e.target.value })}
          />
          <div className="mt-2 flex gap-2">
            <button type="button" className="btn-primary !px-3 !py-1.5 text-xs" onClick={() => { onApply(suggestion.text); setSuggestion(null) }}>
              Apply
            </button>
            <button type="button" className="btn-secondary !px-3 !py-1.5 text-xs" onClick={() => setSuggestion(null)}>
              Discard
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
