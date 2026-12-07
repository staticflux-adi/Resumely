import React, { useMemo, useState } from 'react'
import { Check, Copy, RefreshCw, Sparkles } from 'lucide-react'
import { useToast } from '@/components/ui/Toast'
import { AiContext, AiLength, AiResult, AiTask, AiTone, LENGTHS, TASKS, TONES, generateContent } from '@/services/ai'
import AiChip from './AiChip'
import GeneratingPill from './GeneratingPill'

interface Props {
  task: AiTask
  context?: AiContext
  initialPrompt?: string
  /** When omitted the card is copy-only (e.g. cover letters). */
  insertLabel?: string
  onInsert?: (items: string[]) => void
  compact?: boolean
}

export default function AiGeneratorCard({ task, context, initialPrompt = '', insertLabel, onInsert, compact = false }: Props) {
  const meta = TASKS.find((t) => t.id === task) ?? TASKS[0]
  const { showToast } = useToast()
  const [prompt, setPrompt] = useState(initialPrompt)
  const [tone, setTone] = useState<AiTone>('professional')
  const [length, setLength] = useState<AiLength>('medium')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<AiResult | null>(null)
  const [items, setItems] = useState<string[]>([])
  const [selected, setSelected] = useState<boolean[]>([])

  const groupSizes = useMemo(() => {
    const sizes = new Map<number, number>()
    result?.groups.forEach((g) => sizes.set(g, (sizes.get(g) ?? 0) + 1))
    return sizes
  }, [result])

  const run = async () => {
    setLoading(true)
    try {
      const res = await generateContent({ task, prompt, tone, length, context })
      const seen = new Set<number>()
      setResult(res)
      setItems(res.items)
      setSelected(res.groups.map((g) => (seen.has(g) ? false : (seen.add(g), true))))
    } catch (error) {
      console.error(error)
      showToast('Could not generate content', 'error')
    } finally {
      setLoading(false)
    }
  }

  const toggle = (index: number) => {
    if (!result) return
    const group = result.groups[index]
    const alternatives = (groupSizes.get(group) ?? 1) > 1
    setSelected((prev) =>
      prev.map((on, i) => {
        if (i === index) return !on
        if (alternatives && result.groups[i] === group) return false
        return on
      }),
    )
  }

  const chosen = items.filter((_, i) => selected[i])

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      showToast('Copied to clipboard')
    } catch {
      showToast('Copy is not available in this browser', 'error')
    }
  }

  const isList = meta.format === 'list'
  const canGenerate = task === 'interview' || prompt.trim().length > 0

  return (
    <div className={`rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 ${compact ? 'p-4' : 'p-5'}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-brand-600 dark:text-brand-400" />
          <h3 className="text-sm font-semibold text-slate-800 dark:text-white">{meta.label}</h3>
          <AiChip />
        </div>
      </div>

      <textarea
        className="input mt-3 min-h-[84px] resize-y"
        placeholder={meta.placeholder}
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        aria-label={`Describe your ${meta.label.toLowerCase()}`}
      />

      <div className="mt-3 flex flex-wrap items-end gap-3">
        <div>
          <label className="label" htmlFor={`tone-${task}`}>Tone</label>
          <select id={`tone-${task}`} className="input !w-auto !py-2" value={tone} onChange={(e) => setTone(e.target.value as AiTone)}>
            {TONES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor={`len-${task}`}>Length</label>
          <select id={`len-${task}`} className="input !w-auto !py-2" value={length} onChange={(e) => setLength(e.target.value as AiLength)}>
            {LENGTHS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
          </select>
        </div>
        <div className="ml-auto">
          {loading ? (
            <GeneratingPill />
          ) : (
            <button className="btn-primary !py-2.5 text-sm" onClick={run} disabled={!canGenerate}>
              {result ? <RefreshCw className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
              {result ? 'Regenerate' : 'Generate'}
            </button>
          )}
        </div>
      </div>

      {result && (
        <div className="mt-5 space-y-3">
          {result.note && <p className="text-xs text-slate-500 dark:text-slate-400">{result.note}</p>}
          {items.length === 0 && !result.note && <p className="text-sm text-slate-500">Nothing to show — try adding more detail.</p>}

          {items.map((text, i) => {
            const alternatives = result.groups[i] !== undefined && (groupSizes.get(result.groups[i]) ?? 1) > 1
            return (
              <div key={i} className={`flex gap-2.5 rounded-lg border p-2.5 ${selected[i] ? 'border-brand-300 bg-brand-50/50 dark:border-brand-700 dark:bg-brand-950/20' : 'border-slate-200 dark:border-slate-700'}`}>
                {(onInsert || alternatives) && (
                  <button
                    type="button"
                    onClick={() => toggle(i)}
                    aria-pressed={selected[i]}
                    aria-label={selected[i] ? 'Deselect' : 'Select'}
                    className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${selected[i] ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 dark:border-slate-600'}`}
                  >
                    {selected[i] && <Check className="h-3.5 w-3.5" />}
                  </button>
                )}
                <textarea
                  className="min-h-0 flex-1 resize-y rounded bg-transparent p-1 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-brand-200 dark:text-slate-100"
                  rows={isList ? 1 : Math.min(14, Math.max(2, Math.ceil(text.length / 70) + text.split('\n').length - 1))}
                  value={text}
                  onChange={(e) => setItems((prev) => prev.map((t, idx) => (idx === i ? e.target.value : t)))}
                  aria-label={alternatives ? `Option ${i + 1}` : `Result ${i + 1}`}
                />
                <button type="button" onClick={() => copy(text)} className="mt-0.5 h-7 w-7 shrink-0 rounded text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800" aria-label="Copy">
                  <Copy className="mx-auto h-4 w-4" />
                </button>
              </div>
            )
          })}

          {items.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {onInsert && insertLabel && (
                <button className="btn-primary !py-2 text-sm" disabled={chosen.length === 0} onClick={() => onInsert(chosen)}>
                  {insertLabel} {chosen.length > 0 && `(${chosen.length})`}
                </button>
              )}
              <button className="btn-secondary !py-2 text-sm" onClick={() => copy(chosen.length ? chosen.join('\n') : items.join('\n'))}>
                <Copy className="h-4 w-4" /> Copy {chosen.length ? 'selected' : 'all'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
