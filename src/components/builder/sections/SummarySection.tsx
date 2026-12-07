import React from 'react'
import { SectionHeader } from './shared'
import { AiContext } from '@/services/ai'
import AiEditToolbar from '@/components/ai/AiEditToolbar'
import AiCollapsible from '@/components/ai/AiCollapsible'
import AiGeneratorCard from '@/components/ai/AiGeneratorCard'

interface Props {
  value: string
  onChange: (value: string) => void
  context?: AiContext
}

export default function SummarySection({ value, onChange, context }: Props) {
  return (
    <div>
      <SectionHeader
        title="Professional Summary"
        description="A short, punchy overview of your experience and strengths (2–4 sentences)."
      />
      <textarea
        className="input min-h-[160px] resize-y"
        placeholder="Results-driven software engineer with 5+ years of experience building scalable web applications..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <p className="mt-2 text-right text-xs text-slate-500 dark:text-slate-400">{value.length} characters</p>

      <AiEditToolbar value={value} onApply={onChange} />
      <AiCollapsible label="Generate a summary with AI">
        <AiGeneratorCard task="summary" context={context} insertLabel="Use as summary" onInsert={(items) => onChange(items.join(' '))} compact />
      </AiCollapsible>
    </div>
  )
}
