import React from 'react'
import { motion, useReducedMotion } from 'framer-motion'

/**
 * Soft fade when a page mounts. Opacity only: a transform on this wrapper would
 * re-anchor `position: fixed` children (floating navbar, modals) while it runs.
 */
export default function PageTransition({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}
