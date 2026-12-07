import React from 'react'
import { motion } from 'framer-motion'

/** Animated "Generating •••" pill shown while the writer works. */
export default function GeneratingPill({ label = 'Generating' }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white">
      {label}
      <span className="flex gap-1" aria-hidden>
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="h-1.5 w-1.5 rounded-full bg-white"
            animate={{ opacity: [0.25, 1, 0.25] }}
            transition={{ duration: 1, repeat: Infinity, delay: i * 0.18 }}
          />
        ))}
      </span>
    </span>
  )
}
