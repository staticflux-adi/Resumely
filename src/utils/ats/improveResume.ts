import { Resume } from '@/types/resume'
import { AiSuggestion } from '@/types/ats'
import { WEAK_TO_STRONG, WEAK_VERB_PATTERN } from './keywordDictionary'

let idCounter = 0
const nextId = () => `sugg_${++idCounter}`

/** Swaps a leading weak phrase for a stronger verb. Only the opener changes —
 *  every fact after it is left exactly as the user wrote it. */
function strengthenOpener(text: string): string | null {
  const match = text.match(WEAK_VERB_PATTERN)
  if (!match) return null
  const weakPhrase = match[0]
  const replacement = WEAK_TO_STRONG[weakPhrase.toLowerCase()]
  if (!replacement) return null
  const rest = text.slice(weakPhrase.length).replace(/^\s+/, '')
  return `${replacement} ${rest}`
}

/** Trims an overly long line at the nearest sentence/clause boundary. */
function trimLongLine(text: string, limit = 180): string | null {
  if (text.length <= limit) return null
  const truncated = text.slice(0, limit)
  const lastBreak = Math.max(truncated.lastIndexOf('. '), truncated.lastIndexOf(', '), truncated.lastIndexOf(' — '))
  const cut = lastBreak > limit * 0.5 ? truncated.slice(0, lastBreak) : truncated
  return `${cut.trim().replace(/[,;]$/, '')}.`
}

/** Builds a summary scaffold strictly from the user's own stated title and
 *  skills — never invents experience, years, or achievements. */
function buildSummaryScaffold(resume: Resume): string | null {
  const { personal, technicalSkills } = resume.data
  if (!personal.title) return null
  const topSkills = technicalSkills.slice(0, 4).map((s) => s.name).filter(Boolean)
  const skillsPart = topSkills.length > 0 ? ` with hands-on experience in ${topSkills.join(', ')}` : ''
  return `${personal.title}${skillsPart}. Focused on delivering clean, reliable work and collaborating effectively across teams.`
}

/**
 * Generates a list of safe, reviewable suggestions across summary, experience
 * bullets, and project descriptions. Every suggestion only changes wording —
 * it never adds a claim, number, or achievement the user didn't already state.
 * Nothing is applied until the user explicitly accepts it.
 */
export function generateImprovementSuggestions(resume: Resume): AiSuggestion[] {
  const suggestions: AiSuggestion[] = []
  const { data } = resume

  // Summary
  if (!data.summary.trim()) {
    const scaffold = buildSummaryScaffold(resume)
    if (scaffold) {
      suggestions.push({
        id: nextId(),
        target: { type: 'summary' },
        label: 'Add a starter summary',
        reason: 'Built from your title and top skills — edit it to add your own voice and specifics.',
        before: '(empty)',
        after: scaffold,
      })
    }
  } else {
    const trimmed = trimLongLine(data.summary, 320)
    if (trimmed) {
      suggestions.push({
        id: nextId(),
        target: { type: 'summary' },
        label: 'Tighten your summary',
        reason: 'Shorter summaries get read in full; long ones get skimmed.',
        before: data.summary,
        after: trimmed,
      })
    }
  }

  // Experience bullets
  data.experience.forEach((exp) => {
    exp.bullets.forEach((bullet, idx) => {
      if (!bullet.trim()) return
      const strengthened = strengthenOpener(bullet)
      if (strengthened) {
        suggestions.push({
          id: nextId(),
          target: { type: 'experienceBullet', experienceId: exp.id, bulletIndex: idx },
          label: `Strengthen a bullet under ${exp.jobTitle || 'this role'}`,
          reason: 'Leads with an active, ownership-driven verb instead of a passive phrase.',
          before: bullet,
          after: strengthened,
        })
        return
      }
      const trimmed = trimLongLine(bullet)
      if (trimmed) {
        suggestions.push({
          id: nextId(),
          target: { type: 'experienceBullet', experienceId: exp.id, bulletIndex: idx },
          label: `Shorten a bullet under ${exp.jobTitle || 'this role'}`,
          reason: 'Keeps the bullet scannable in a few seconds.',
          before: bullet,
          after: trimmed,
        })
      }
    })
  })

  // Project descriptions
  data.projects.forEach((proj) => {
    if (!proj.description.trim()) return
    const strengthened = strengthenOpener(proj.description)
    const trimmed = trimLongLine(proj.description)
    const after = strengthened ?? trimmed
    if (after) {
      suggestions.push({
        id: nextId(),
        target: { type: 'projectDescription', projectId: proj.id },
        label: `Improve description for "${proj.name || 'project'}"`,
        reason: strengthened
          ? 'Leads with an active verb instead of a passive phrase.'
          : 'Keeps the description tight and scannable.',
        before: proj.description,
        after,
      })
    }
  })

  return suggestions
}
