import React, { useState } from 'react'
import { KeywordCategoryAnalysis } from '@/types/ats'
import { ChevronDown } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function KeywordAnalyzer({ keywords }: { keywords: KeywordCategoryAnalysis[] }) {
  const [openCategory, setOpenCategory] = useState<string | null>(keywords[0]?.category ?? null)

  return (
    <div className="card p-6">
      <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Keyword Analysis</h2>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Coverage of common keywords across your resume, by category.
      </p>

      <div className="mt-5 space-y-3">
        {keywords.map((k) => {
          const isOpen = openCategory === k.category
          return (
            <div key={k.category} className="rounded-md border border-slate-200 dark:border-slate-800">
              <button
                onClick={() => setOpenCategory(isOpen ? null : k.category)}
                className="flex w-full items-center justify-between px-4 py-3 text-left"
              >
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{k.category}</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <div className="h-1.5 w-32 rounded-full bg-slate-100 dark:bg-slate-800">
                      <div className="h-1.5 rounded-full bg-brand-600" style={{ width: `${k.densityPercent}%` }} />
                    </div>
                    <span className="text-xs text-slate-500 dark:text-slate-400">{k.matched.length} matched · {k.densityPercent}%</span>
                  </div>
                </div>
                <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                </motion.span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    <div className="space-y-3 px-4 pb-4">
                      {k.matched.length > 0 && (
                        <div>
                          <p className="mb-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">Matched</p>
                          <div className="flex flex-wrap gap-1.5">
                            {k.matched.map((kw) => (
                              <span key={kw} className="rounded-full bg-success-50 px-2.5 py-1 text-xs font-medium text-success-700 dark:bg-success-950/40">
                                {kw}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      {k.recommended.length > 0 && (
                        <div>
                          <p className="mb-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">Recommended to add</p>
                          <div className="flex flex-wrap gap-1.5">
                            {k.recommended.map((kw) => (
                              <span key={kw} className="rounded-full border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-500 dark:border-slate-700 dark:text-slate-400">
                                {kw}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        })}
      </div>
    </div>
  )
}
