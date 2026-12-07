import { useMemo } from 'react'
import { Resume } from '@/types/resume'
import { analyzeResume } from '@/utils/ats/analyzeResume'
import { matchJobDescription } from '@/utils/ats/jobMatch'
import { generateImprovementSuggestions } from '@/utils/ats/improveResume'

/** Live-recomputes the full ATS analysis whenever the resume changes. */
export function useAtsAnalysis(resume: Resume | undefined) {
  return useMemo(() => (resume ? analyzeResume(resume) : null), [resume])
}

export function useJobMatch(resume: Resume | undefined, jobDescription: string) {
  return useMemo(
    () => (resume ? matchJobDescription(resume.data, jobDescription) : null),
    [resume, jobDescription],
  )
}

export function useImprovementSuggestions(resume: Resume | undefined) {
  return useMemo(() => (resume ? generateImprovementSuggestions(resume) : []), [resume])
}
