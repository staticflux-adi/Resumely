import React from 'react'
import { Sparkles } from 'lucide-react'
import { aiProviderLabel, isRemoteAi } from '@/services/ai'

export default function AiChip() {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-md bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700 dark:bg-brand-950/60 dark:text-brand-300"
      title={isRemoteAi ? 'Using your configured AI endpoint' : 'Runs on-device. Set VITE_AI_ENDPOINT to use a language model.'}
    >
      <Sparkles className="h-3 w-3" />
      {aiProviderLabel}
    </span>
  )
}
