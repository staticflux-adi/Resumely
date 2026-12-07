import { ResumeData } from '@/types/resume'
import { JobMatchResult } from '@/types/ats'
import { ALL_TECHNICAL_KEYWORDS, SOFT_SKILLS, STOP_WORDS } from './keywordDictionary'
import { gatherFullText, matchKeyword } from './analyzeResume'

const KNOWN_TERMS = [...ALL_TECHNICAL_KEYWORDS, ...SOFT_SKILLS]

/** Pulls out recognizable skill/tech terms mentioned in a job description. */
function extractCandidateSkills(jobDescription: string): string[] {
  const found = KNOWN_TERMS.filter((term) => matchKeyword(jobDescription, term))

  // Also pick up capitalized multi-word or camel-case tokens we don't have
  // in the dictionary (e.g. an internal tool name), as a light best-effort.
  const words = jobDescription
    .replace(/[(),.:;/]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
  const extras = words.filter((w) => {
    const clean = w.replace(/[^a-zA-Z0-9+#.]/g, '')
    if (clean.length < 3) return false
    if (STOP_WORDS.has(clean.toLowerCase())) return false
    const looksLikeTech = /^[A-Z][a-zA-Z0-9.+#]*$/.test(clean) && clean !== clean.toUpperCase()
    return looksLikeTech && !found.some((f) => f.toLowerCase() === clean.toLowerCase())
  })

  return [...new Set([...found, ...extras])].slice(0, 40)
}

export function matchJobDescription(data: ResumeData, jobDescription: string): JobMatchResult {
  if (!jobDescription.trim()) {
    return { matchPercent: 0, matchedSkills: [], missingSkills: [], missingCertifications: [], recommendedImprovements: [] }
  }

  const resumeText = gatherFullText(data)
  const candidateSkills = extractCandidateSkills(jobDescription)

  const matchedSkills = candidateSkills.filter((skill) => matchKeyword(resumeText, skill))
  const missingSkills = candidateSkills.filter((skill) => !matchedSkills.includes(skill))

  const matchPercent = candidateSkills.length > 0
    ? Math.round((matchedSkills.length / candidateSkills.length) * 100)
    : 0

  const mentionsCertification = /certifi(ed|cation)/i.test(jobDescription)
  const hasCertifications = data.certifications.length > 0
  const missingCertifications = mentionsCertification && !hasCertifications
    ? ['The job description mentions certification requirements — none are listed on your resume.']
    : []

  const recommendedImprovements: string[] = []
  if (missingSkills.length > 0) {
    recommendedImprovements.push(`Add or highlight: ${missingSkills.slice(0, 6).join(', ')}`)
  }
  if (missingCertifications.length > 0) {
    recommendedImprovements.push('Consider adding relevant certifications mentioned in the posting.')
  }
  if (matchPercent < 50) {
    recommendedImprovements.push('Your overall match is low — tailor your skills and summary toward this specific role before applying.')
  }

  return { matchPercent, matchedSkills, missingSkills, missingCertifications, recommendedImprovements }
}
