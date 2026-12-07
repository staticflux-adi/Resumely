// Types for the ATS Analysis module. Additive only — does not modify any
// existing resume/theme types in '@/types/resume'.

export type AtsRating = 'Excellent' | 'Good' | 'Average' | 'Needs Improvement'

export type AtsSeverity = 'high' | 'medium' | 'low'

export type AtsSectionKey =
  | 'formatting'
  | 'structure'
  | 'contact'
  | 'summary'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'education'
  | 'certifications'
  | 'grammar'
  | 'keywords'
  | 'compatibility'

export interface AtsSectionScore {
  key: AtsSectionKey
  label: string
  score: number // 0-100
  status: 'excellent' | 'good' | 'average' | 'poor'
  recommendation: string
}

export interface AtsIssue {
  id: string
  severity: AtsSeverity
  title: string
  description: string
  category: AtsSectionKey
}

export interface AtsRecommendation {
  id: string
  title: string
  why: string
  category: AtsSectionKey
}

export interface AtsChecklistItem {
  id: string
  label: string
  done: boolean
  section?: string // builder section key to deep-link to, if applicable
}

export interface AtsAnalytics {
  wordCount: number
  readingTimeMin: number
  bulletCount: number
  pageEstimate: number
  sectionCount: number
  technicalSkillCount: number
  softSkillCount: number
  actionVerbCount: number
  avgBulletLength: number
  keywordDensity: number // %
  readabilityScore: number // 0-100, higher = easier to read
  completionPercent: number // 0-100
}

export type KeywordCategoryId =
  | 'Programming Languages'
  | 'Frameworks'
  | 'Libraries'
  | 'Cloud'
  | 'Databases'
  | 'Developer Tools'
  | 'Soft Skills'

export interface KeywordCategoryAnalysis {
  category: KeywordCategoryId
  matched: string[]
  missing: string[]
  recommended: string[]
  densityPercent: number
}

export interface JobMatchResult {
  matchPercent: number
  matchedSkills: string[]
  missingSkills: string[]
  missingCertifications: string[]
  recommendedImprovements: string[]
}

export interface AtsCompatibility {
  level: 'High Chance' | 'Medium Chance' | 'Low Chance'
  friendly: boolean
  explanation: string
}

export interface AtsAnalysisResult {
  overallScore: number
  rating: AtsRating
  sections: AtsSectionScore[]
  issues: AtsIssue[]
  recommendations: AtsRecommendation[]
  checklist: AtsChecklistItem[]
  analytics: AtsAnalytics
  keywords: KeywordCategoryAnalysis[]
  strengths: string[]
  weaknesses: string[]
  compatibility: AtsCompatibility
}

export type AiSuggestionTarget =
  | { type: 'summary' }
  | { type: 'experienceBullet'; experienceId: string; bulletIndex: number }
  | { type: 'projectDescription'; projectId: string }

export interface AiSuggestion {
  id: string
  target: AiSuggestionTarget
  label: string
  reason: string
  before: string
  after: string
}
