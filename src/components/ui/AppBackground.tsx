import React from 'react'

/** Soft, static backdrop for app pages: layered gradient blobs plus film grain. Purely decorative. */
export default function AppBackground() {
  return (
    <div aria-hidden className="noise pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-slate-50 dark:bg-slate-950">
      <div className="absolute -left-32 -top-32 h-[420px] w-[420px] rounded-full bg-emerald-200/50 blur-3xl dark:bg-emerald-500/10" />
      <div className="absolute -right-24 top-1/3 h-[360px] w-[360px] rounded-full bg-teal-200/40 blur-3xl dark:bg-teal-500/10" />
      <div className="absolute -bottom-24 left-1/3 h-[320px] w-[320px] rounded-full bg-amber-100/60 blur-3xl dark:bg-amber-500/5" />
    </div>
  )
}
