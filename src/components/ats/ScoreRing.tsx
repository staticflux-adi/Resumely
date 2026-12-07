import React from 'react'
import { motion } from 'framer-motion'
import { useCountUp } from './useCountUp'
import { AtsRating } from '@/types/ats'

interface Props {
  score: number
  rating?: AtsRating
  size?: number
  strokeWidth?: number
  label?: string
}

function colorForScore(score: number): { stroke: string; text: string } {
  if (score >= 90) return { stroke: '#16a34a', text: 'text-success-600' } // green
  if (score >= 75) return { stroke: '#2563eb', text: 'text-brand-600' } // blue
  if (score >= 60) return { stroke: '#ea580c', text: 'text-orange-600' } // orange
  return { stroke: '#dc2626', text: 'text-red-600' } // red
}

export default function ScoreRing({ score, rating, size = 140, strokeWidth = 10, label }: Props) {
  const animated = useCountUp(score)
  const { stroke, text } = colorForScore(score)
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            className="text-slate-100 dark:text-slate-800"
            strokeWidth={strokeWidth}
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`font-display text-3xl font-semibold ${text}`}>{animated}</span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">/ 100</span>
        </div>
      </div>
      {(rating || label) && (
        <p className={`mt-2 text-sm font-semibold ${text}`}>{rating ?? label}</p>
      )}
    </div>
  )
}
