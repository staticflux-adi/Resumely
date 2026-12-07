import { Resume, ResumeData, ExperienceItem, ProjectItem } from '@/types/resume'
import {
  AtsAnalysisResult, AtsSectionScore, AtsSectionKey, AtsIssue, AtsRecommendation,
  AtsChecklistItem, AtsAnalytics, KeywordCategoryAnalysis, AtsRating, AtsCompatibility,
} from '@/types/ats'
import {
  KEYWORD_CATEGORIES, STRONG_ACTION_VERBS, WEAK_VERB_PATTERN, METRIC_PATTERN,
} from './keywordDictionary'
import { countWords, readabilityScore, estimateReadingTimeMinutes } from './textStats'

let idCounter = 0
const nextId = (prefix: string) => `${prefix}_${++idCounter}`

function statusFor(score: number): AtsSectionScore['status'] {
  if (score >= 90) return 'excellent'
  if (score >= 75) return 'good'
  if (score >= 60) return 'average'
  return 'poor'
}

export function ratingFor(score: number): AtsRating {
  if (score >= 90) return 'Excellent'
  if (score >= 75) return 'Good'
  if (score >= 60) return 'Average'
  return 'Needs Improvement'
}

function clamp(n: number, min = 0, max = 100) {
  return Math.max(min, Math.min(max, n))
}

function allBulletsFlat(experience: ExperienceItem[]): { expId: string; text: string }[] {
  const out: { expId: string; text: string }[] = []
  experience.forEach((e) => {
    e.bullets.filter(Boolean).forEach((b) => out.push({ expId: e.id, text: b }))
    if (e.description) out.push({ expId: e.id, text: e.description })
  })
  return out
}

function gatherFullText(data: ResumeData): string {
  const parts: string[] = [data.summary]
  data.experience.forEach((e) => {
    parts.push(e.jobTitle, e.company, e.description, ...e.bullets)
  })
  data.education.forEach((e) => parts.push(e.degree, e.field, e.description))
  data.projects.forEach((p) => parts.push(p.name, p.technologies, p.description))
  data.technicalSkills.forEach((s) => parts.push(s.name))
  data.softSkills.forEach((s) => parts.push(s.name))
  data.certifications.forEach((c) => parts.push(c.name, c.issuer))
  data.achievements.forEach((a) => parts.push(a.title, a.description))
  data.customSections.forEach((s) => s.items.forEach((i) => parts.push(i.heading, i.description)))
  return parts.filter(Boolean).join(' \n ')
}

function matchKeyword(text: string, keyword: string): boolean {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const caseSensitive = keyword.length <= 2 || keyword === 'Go'
  const pattern = new RegExp(`(^|[^a-zA-Z0-9])${escaped}([^a-zA-Z0-9]|$)`, caseSensitive ? '' : 'i')
  return pattern.test(text)
}

// ---------------------------------------------------------------------------
// Section scorers — each returns a score 0-100, a recommendation, and pushes
// any issues it finds onto the shared issues array.
// ---------------------------------------------------------------------------

function scoreContact(data: ResumeData, issues: AtsIssue[]): AtsSectionScore {
  const p = data.personal
  let score = 0
  if (p.email) score += 35
  else issues.push({ id: nextId('issue'), severity: 'high', title: 'Missing email address', description: 'Recruiters and ATS parsers expect a direct email in the header.', category: 'contact' })

  if (p.phone) score += 25
  else issues.push({ id: nextId('issue'), severity: 'high', title: 'Missing phone number', description: 'Add a phone number so recruiters can reach you directly.', category: 'contact' })

  if (p.linkedin) score += 15
  else issues.push({ id: nextId('issue'), severity: 'medium', title: 'Missing LinkedIn', description: 'A LinkedIn profile is one of the first things recruiters check.', category: 'contact' })

  if (p.github) score += 10
  else issues.push({ id: nextId('issue'), severity: 'low', title: 'Missing GitHub', description: 'For technical roles, a GitHub link lets recruiters see your work.', category: 'contact' })

  if (p.portfolio || p.website) score += 15
  else issues.push({ id: nextId('issue'), severity: 'low', title: 'Missing portfolio or website', description: 'A portfolio link gives recruiters more context on your work.', category: 'contact' })

  const rec = score >= 90
    ? 'Your contact section is complete.'
    : 'Fill in the missing contact links so recruiters have every way to reach you.'
  return { key: 'contact', label: 'Contact Information', score: clamp(score), status: statusFor(score), recommendation: rec }
}

function scoreSummary(data: ResumeData, issues: AtsIssue[]): AtsSectionScore {
  const words = countWords(data.summary)
  let score: number
  if (words === 0) {
    score = 0
    issues.push({ id: nextId('issue'), severity: 'high', title: 'No professional summary', description: 'A 2–4 sentence summary at the top helps both recruiters and ATS parsers understand your profile fast.', category: 'summary' })
  } else if (words < 15) {
    score = 45
    issues.push({ id: nextId('issue'), severity: 'medium', title: 'Weak summary', description: 'Your summary is quite short — aim for 30–60 words covering your role, strengths, and focus area.', category: 'summary' })
  } else if (words > 90) {
    score = 60
    issues.push({ id: nextId('issue'), severity: 'low', title: 'Summary runs long', description: 'Trim your summary to 2–4 focused sentences — recruiters skim this section in seconds.', category: 'summary' })
  } else {
    score = 85 + Math.min(15, Math.round((words - 15) / 5))
  }
  const rec = score >= 85
    ? 'Your summary is well-scoped.'
    : words === 0
      ? 'Add a short summary stating your title, years of focus, and top strengths.'
      : 'Tighten your summary to 30–60 words that lead with your title and strongest skills.'
  return { key: 'summary', label: 'Summary', score: clamp(score), status: statusFor(score), recommendation: rec }
}

function scoreExperience(data: ResumeData, issues: AtsIssue[]): AtsSectionScore {
  const exp = data.experience
  if (exp.length === 0) {
    issues.push({ id: nextId('issue'), severity: 'high', title: 'No work experience listed', description: 'Add at least one role — even internships or freelance work count.', category: 'experience' })
    return { key: 'experience', label: 'Experience', score: 0, status: 'poor', recommendation: 'Add your work experience with a few bullet points per role.' }
  }

  const bullets = allBulletsFlat(exp)
  const withBullets = exp.filter((e) => e.bullets.filter(Boolean).length > 0).length
  const withDates = exp.filter((e) => e.startDate && (e.current || e.endDate)).length
  const weakBullets = bullets.filter((b) => WEAK_VERB_PATTERN.test(b.text.trim()))
  const strongVerbBullets = bullets.filter((b) => STRONG_ACTION_VERBS.some((v) => new RegExp(`^${v}\\b`, 'i').test(b.text.trim())))
  const withMetrics = bullets.filter((b) => METRIC_PATTERN.test(b.text))
  const longBullets = bullets.filter((b) => b.text.length > 220)

  let score = 30
  score += Math.min(20, exp.length * 7) // entry count
  score += (withBullets / exp.length) * 20 // has bullets
  score += (withDates / exp.length) * 10 // has dates
  score += bullets.length > 0 ? (withMetrics.length / bullets.length) * 15 : 0
  score += bullets.length > 0 ? (strongVerbBullets.length / bullets.length) * 5 : 0

  if (weakBullets.length > 0) {
    issues.push({ id: nextId('issue'), severity: 'medium', title: 'Weak action verbs', description: `${weakBullets.length} bullet point${weakBullets.length > 1 ? 's' : ''} open with vague phrasing like "responsible for" or "helped with". Lead with a strong verb instead.`, category: 'experience' })
  }
  if (withMetrics.length === 0 && bullets.length > 0) {
    issues.push({ id: nextId('issue'), severity: 'high', title: 'No measurable results', description: 'None of your bullet points include a number, percentage, or metric. Quantified impact is what recruiters scan for first.', category: 'experience' })
  }
  if (withDates < exp.length) {
    issues.push({ id: nextId('issue'), severity: 'low', title: 'Missing dates on some roles', description: 'Add start and end dates to every role so your timeline is easy to follow.', category: 'experience' })
  }
  if (longBullets.length > 0) {
    issues.push({ id: nextId('issue'), severity: 'low', title: 'Long paragraphs in experience', description: `${longBullets.length} bullet point${longBullets.length > 1 ? 's are' : ' is'} quite long — keep each to a single, punchy line.`, category: 'experience' })
  }

  const rec = score >= 85
    ? 'Your experience section is strong — clear roles, dates, and measurable impact.'
    : 'Lead each bullet with a strong verb and back it with a number wherever possible.'
  return { key: 'experience', label: 'Experience', score: clamp(score), status: statusFor(score), recommendation: rec }
}

function scoreProjects(data: ResumeData, issues: AtsIssue[]): AtsSectionScore {
  const projects = data.projects
  if (projects.length === 0) {
    issues.push({ id: nextId('issue'), severity: 'medium', title: 'No projects listed', description: 'Projects are especially valuable for early-career or technical roles — add at least one.', category: 'projects' })
    return { key: 'projects', label: 'Projects', score: 30, status: 'poor', recommendation: 'Add one or two projects with the tech stack and a short outcome-focused description.' }
  }

  const withTech = projects.filter((p) => p.technologies.trim().length > 0).length
  const withLinks = projects.filter((p) => p.githubLink || p.liveLink).length
  const weakDescriptions = projects.filter((p: ProjectItem) => countWords(p.description) < 10)

  let score = 40
  score += Math.min(25, projects.length * 12)
  score += (withTech / projects.length) * 20
  score += (withLinks / projects.length) * 15

  if (weakDescriptions.length > 0) {
    issues.push({ id: nextId('issue'), severity: 'medium', title: 'Weak project descriptions', description: `${weakDescriptions.length} project${weakDescriptions.length > 1 ? 's have' : ' has'} a very short description — explain what you built and its outcome.`, category: 'projects' })
  }
  if (withLinks < projects.length) {
    issues.push({ id: nextId('issue'), severity: 'low', title: 'Missing project links', description: 'Add a GitHub or live demo link so reviewers can see the project firsthand.', category: 'projects' })
  }

  const rec = score >= 85
    ? 'Your projects are well-documented with tech stacks and links.'
    : 'Add the tech stack and a live/GitHub link to each project, and describe the outcome, not just the task.'
  return { key: 'projects', label: 'Projects', score: clamp(score), status: statusFor(score), recommendation: rec }
}

function scoreSkills(data: ResumeData, issues: AtsIssue[]): AtsSectionScore {
  const technical = data.technicalSkills.map((s) => s.name.trim()).filter(Boolean)
  const soft = data.softSkills.map((s) => s.name.trim()).filter(Boolean)
  const allLower = [...technical, ...soft].map((s) => s.toLowerCase())
  const duplicates = allLower.filter((s, i) => allLower.indexOf(s) !== i)

  let score = 20
  score += Math.min(45, technical.length * 6)
  score += Math.min(20, soft.length * 5)

  if (technical.length === 0) {
    issues.push({ id: nextId('issue'), severity: 'high', title: 'No technical skills listed', description: 'ATS systems scan for specific technical keywords — add your core tools and languages.', category: 'skills' })
  }
  if (duplicates.length > 0) {
    issues.push({ id: nextId('issue'), severity: 'low', title: 'Duplicate skills', description: 'Some skills are listed more than once — remove duplicates to keep the list clean.', category: 'skills' })
    score -= 5
  }

  const rec = score >= 85
    ? 'Good spread of technical and soft skills.'
    : 'List 8–12 technical skills relevant to the role, plus a few key soft skills.'
  return { key: 'skills', label: 'Skills', score: clamp(score), status: statusFor(score), recommendation: rec }
}

function scoreEducation(data: ResumeData): AtsSectionScore {
  const score = data.education.length > 0 ? 90 : 40
  const rec = data.education.length > 0 ? 'Education section looks complete.' : 'Add your most recent degree or program.'
  return { key: 'education', label: 'Education', score, status: statusFor(score), recommendation: rec }
}

function scoreCertifications(data: ResumeData, issues: AtsIssue[]): AtsSectionScore {
  const score = data.certifications.length > 0 ? clamp(70 + data.certifications.length * 10) : 45
  if (data.certifications.length === 0) {
    issues.push({ id: nextId('issue'), severity: 'low', title: 'No certifications', description: 'Relevant certifications can strengthen your resume, especially early in your career.', category: 'certifications' })
  }
  const rec = data.certifications.length > 0 ? 'Certifications add credibility here.' : 'Consider adding relevant certifications if you have any.'
  return { key: 'certifications', label: 'Certifications', score, status: statusFor(score), recommendation: rec }
}

function scoreFormatting(resume: Resume, issues: AtsIssue[]): AtsSectionScore {
  const data = resume.data
  let score = 100
  const nonEmptySections = data.sectionOrder.filter((key) => sectionHasAnyContent(key, data))
  const emptySections = data.sectionOrder.filter((key) => !sectionHasAnyContent(key, data))

  if (emptySections.length > 2) {
    score -= 15
    issues.push({ id: nextId('issue'), severity: 'low', title: 'Several empty sections', description: 'A few sections in your section order have no content yet — fill them in or remove them.', category: 'formatting' })
  }
  if (data.sectionOrder[0] !== 'summary' && data.summary) {
    score -= 5
  }
  if (nonEmptySections.length < 3) {
    score -= 20
    issues.push({ id: nextId('issue'), severity: 'medium', title: 'Resume is too sparse', description: 'Add more sections — recruiters and ATS parsers expect at least experience, education, and skills.', category: 'formatting' })
  }

  const rec = score >= 85 ? 'Section order and structure look clean.' : 'Fill in empty sections or reorder so your strongest content leads.'
  return { key: 'formatting', label: 'Formatting', score: clamp(score), status: statusFor(score), recommendation: rec }
}

function scoreStructure(resume: Resume): AtsSectionScore {
  const order = resume.data.sectionOrder
  const idealFirstFew = ['summary', 'experience']
  const startsWell = idealFirstFew.includes(order[0])
  const score = startsWell ? 88 : 65
  const rec = startsWell
    ? 'Your strongest content leads the resume.'
    : 'Consider moving Summary or Experience earlier in the section order.'
  return { key: 'structure', label: 'Resume Structure', score, status: statusFor(score), recommendation: rec }
}

function scoreGrammar(data: ResumeData, issues: AtsIssue[]): AtsSectionScore {
  const fullText = gatherFullText(data)
  const words = countWords(fullText)
  const read = readabilityScore(fullText)
  let score = clamp(Math.round((read / 100) * 60) + 30)

  if (words > 700) {
    score -= 10
    issues.push({ id: nextId('issue'), severity: 'low', title: 'Too much text overall', description: 'Your resume content is quite long — aim to keep a one-to-two-page resume tight and scannable.', category: 'grammar' })
  }

  const rec = score >= 80 ? 'Text reads clearly and concisely.' : 'Shorten long sentences and keep bullet points punchy for easier scanning.'
  return { key: 'grammar', label: 'Grammar & Readability', score: clamp(score), status: statusFor(score), recommendation: rec }
}

function scoreKeywords(data: ResumeData, keywordAnalysis: KeywordCategoryAnalysis[], issues: AtsIssue[]): AtsSectionScore {
  const totalMatched = keywordAnalysis.reduce((s, k) => s + k.matched.length, 0)
  const score = clamp(30 + totalMatched * 6)
  if (totalMatched < 5) {
    issues.push({ id: nextId('issue'), severity: 'medium', title: 'Low keyword density', description: 'Your resume mentions few recognizable industry keywords. Add specific tools, languages, and frameworks you\'ve used.', category: 'keywords' })
  }
  const rec = score >= 80 ? 'Good keyword coverage across your listed skills.' : 'Weave more specific tools and technologies into your experience and skills sections.'
  return { key: 'keywords', label: 'Keyword Optimization', score, status: statusFor(score), recommendation: rec }
}

function scoreCompatibility(resume: Resume): AtsSectionScore {
  let score = resume.template === 'classic-ats' ? 96 : 78
  const rec = resume.template === 'classic-ats'
    ? 'The Classic ATS template parses cleanly in nearly all applicant tracking systems.'
    : 'This template reads well for humans; switch to the Classic ATS template if you\'re applying somewhere with strict automated screening.'
  return { key: 'compatibility', label: 'ATS Compatibility', score, status: statusFor(score), recommendation: rec }
}

function sectionHasAnyContent(key: string, data: ResumeData): boolean {
  switch (key) {
    case 'summary': return !!data.summary
    case 'experience': return data.experience.length > 0
    case 'education': return data.education.length > 0
    case 'projects': return data.projects.length > 0
    case 'skills': return data.technicalSkills.length > 0 || data.softSkills.length > 0
    case 'certifications': return data.certifications.length > 0
    case 'achievements': return data.achievements.length > 0
    case 'languages': return data.languages.length > 0
    case 'interests': return data.interests.length > 0
    case 'references': return data.references.length > 0
    default:
      if (key.startsWith('custom:')) {
        const id = key.split(':')[1]
        return (data.customSections.find((s) => s.id === id)?.items.length ?? 0) > 0
      }
      return false
  }
}

// ---------------------------------------------------------------------------
// Keyword analysis
// ---------------------------------------------------------------------------

function analyzeKeywords(data: ResumeData): KeywordCategoryAnalysis[] {
  const fullText = gatherFullText(data)
  return KEYWORD_CATEGORIES.map(({ id, list }) => {
    const matched = list.filter((kw) => matchKeyword(fullText, kw))
    const missing = list.filter((kw) => !matched.includes(kw))
    return {
      category: id,
      matched,
      missing,
      recommended: missing.slice(0, 6),
      densityPercent: list.length > 0 ? Math.round((matched.length / list.length) * 100) : 0,
    }
  })
}

// ---------------------------------------------------------------------------
// Analytics
// ---------------------------------------------------------------------------

function computeAnalytics(resume: Resume, sections: AtsSectionScore[]): AtsAnalytics {
  const data = resume.data
  const fullText = gatherFullText(data)
  const wordCount = countWords(fullText)
  const bullets = allBulletsFlat(data.experience)
  const avgBulletLength = bullets.length > 0
    ? Math.round(bullets.reduce((s, b) => s + b.text.length, 0) / bullets.length)
    : 0
  const actionVerbCount = bullets.filter((b) => STRONG_ACTION_VERBS.some((v) => new RegExp(`^${v}\\b`, 'i').test(b.text.trim()))).length
  const nonEmptySections = data.sectionOrder.filter((k) => sectionHasAnyContent(k, data)).length
  const totalSections = data.sectionOrder.length || 1
  const filledFieldsScore = sections.reduce((s, sec) => s + sec.score, 0) / sections.length

  return {
    wordCount,
    readingTimeMin: estimateReadingTimeMinutes(wordCount),
    bulletCount: bullets.length,
    pageEstimate: Math.max(1, Math.ceil(wordCount / 500)),
    sectionCount: nonEmptySections,
    technicalSkillCount: data.technicalSkills.length,
    softSkillCount: data.softSkills.length,
    actionVerbCount,
    avgBulletLength,
    keywordDensity: wordCount > 0 ? Math.round((analyzeKeywords(data).reduce((s, k) => s + k.matched.length, 0) / wordCount) * 1000) / 10 : 0,
    readabilityScore: readabilityScore(fullText),
    completionPercent: clamp(Math.round((nonEmptySections / totalSections) * 60 + (filledFieldsScore / 100) * 40)),
  }
}

// ---------------------------------------------------------------------------
// Strengths / weaknesses / compatibility / recommendations / checklist
// ---------------------------------------------------------------------------

function deriveStrengthsWeaknesses(sections: AtsSectionScore[], data: ResumeData): { strengths: string[]; weaknesses: string[] } {
  const strengths: string[] = []
  const weaknesses: string[] = []

  sections.forEach((s) => {
    if (s.score >= 85) strengths.push(sectionStrengthLabel(s.key))
    if (s.score < 55) weaknesses.push(sectionWeaknessLabel(s.key))
  })

  if (data.technicalSkills.length >= 8) strengths.push('Strong technical skill coverage')
  if (data.projects.length >= 2) strengths.push('Solid project portfolio')
  if (data.experience.some((e) => e.bullets.some((b) => METRIC_PATTERN.test(b)))) strengths.push('Includes quantified achievements')

  return { strengths: [...new Set(strengths)], weaknesses: [...new Set(weaknesses)] }
}

function sectionStrengthLabel(key: AtsSectionKey): string {
  const map: Record<AtsSectionKey, string> = {
    formatting: 'Clean, well-organized formatting', structure: 'Well-ordered sections',
    contact: 'Complete contact information', summary: 'Clear, focused summary',
    experience: 'Strong, well-documented experience', projects: 'Excellent project section',
    skills: 'Strong technical skills', education: 'Clear education background',
    certifications: 'Relevant certifications included', grammar: 'Clean, readable writing',
    keywords: 'Good keyword coverage', compatibility: 'ATS-friendly formatting',
  }
  return map[key]
}

function sectionWeaknessLabel(key: AtsSectionKey): string {
  const map: Record<AtsSectionKey, string> = {
    formatting: 'Formatting needs cleanup', structure: 'Section order could improve',
    contact: 'Incomplete contact information', summary: 'Weak or missing summary',
    experience: 'Experience section needs more detail', projects: 'Weak project descriptions',
    skills: 'Few listed skills', grammar: 'Readability could improve',
    education: 'Education section incomplete', certifications: 'No certifications listed',
    keywords: 'Few recognizable keywords', compatibility: 'May not parse cleanly in all ATS systems',
  }
  return map[key]
}

function deriveCompatibility(resume: Resume, overallScore: number): AtsCompatibility {
  const friendly = resume.template === 'classic-ats' || overallScore >= 75
  const level: AtsCompatibility['level'] = overallScore >= 80 ? 'High Chance' : overallScore >= 60 ? 'Medium Chance' : 'Low Chance'
  const explanation = resume.template === 'classic-ats'
    ? 'The Classic ATS template avoids columns, icons, and graphics that trip up automated parsers.'
    : overallScore >= 75
      ? 'Your content is strong enough to parse well in most systems, though a single-column ATS template is always the safest bet.'
      : 'Improve the sections flagged below, or switch to the Classic ATS template, to raise your parsing reliability.'
  return { level, friendly, explanation }
}

function deriveRecommendations(issues: AtsIssue[]): AtsRecommendation[] {
  const seen = new Set<string>()
  const recs: AtsRecommendation[] = []
  const templates: Partial<Record<string, { title: string; why: string }>> = {
    'Missing email address': { title: 'Add your email address', why: 'It\'s the single most common way recruiters and ATS systems identify and contact you.' },
    'Missing phone number': { title: 'Add a phone number', why: 'Some recruiters prefer to call directly to schedule a screen.' },
    'Missing LinkedIn': { title: 'Add your LinkedIn profile', why: 'Most recruiters cross-check LinkedIn before reaching out.' },
    'Missing GitHub': { title: 'Include your GitHub', why: 'For technical roles, it gives reviewers direct evidence of your code.' },
    'Missing portfolio or website': { title: 'Add a portfolio link', why: 'A live portfolio makes your work tangible instead of just described.' },
    'No professional summary': { title: 'Write a professional summary', why: 'It\'s the first thing read — a strong one frames everything below it.' },
    'Weak summary': { title: 'Expand your summary', why: 'A fuller summary gives recruiters enough context to keep reading.' },
    'Summary runs long': { title: 'Tighten your summary', why: 'Recruiters spend seconds on this section — concise reads as confident.' },
    'No work experience listed': { title: 'Add your work experience', why: 'This is usually the single most-weighted section in any resume screen.' },
    'Weak action verbs': { title: 'Use stronger action verbs', why: 'Verbs like "Led" or "Built" read as ownership; "responsible for" reads as passive.' },
    'No measurable results': { title: 'Add measurable achievements', why: 'Quantified impact (%, $, time saved) is what separates a strong bullet from a task description.' },
    'Missing dates on some roles': { title: 'Add dates to every role', why: 'Gaps or missing dates raise questions ATS and recruiters both flag.' },
    'Long paragraphs in experience': { title: 'Break up long bullet points', why: 'Shorter bullets are easier to scan in the 6–8 seconds recruiters spend per resume.' },
    'No projects listed': { title: 'Add a project or two', why: 'Projects show initiative and hands-on skill beyond a job description.' },
    'Weak project descriptions': { title: 'Improve project descriptions', why: 'Explain the outcome, not just what the project was — that\'s what shows impact.' },
    'Missing project links': { title: 'Link your projects', why: 'A GitHub or live link turns a claim into proof.' },
    'No technical skills listed': { title: 'List your technical skills', why: 'ATS keyword matching relies heavily on this section.' },
    'Duplicate skills': { title: 'Remove duplicate skills', why: 'Duplicates waste space and look unpolished.' },
    'No certifications': { title: 'Add certifications', why: 'Certifications are a fast way to validate specific skills.' },
    'Low keyword density': { title: 'Mention more technologies by name', why: 'ATS systems and recruiters both scan for exact keyword matches to the role.' },
    'Too much text overall': { title: 'Cut your resume down', why: 'A one-to-two page resume gets read fully; a longer one gets skimmed.' },
    'Several empty sections': { title: 'Fill in or remove empty sections', why: 'Empty sections make the resume feel unfinished.' },
    'Resume is too sparse': { title: 'Add more sections', why: 'A fuller picture of your background reduces guesswork for the reader.' },
  }

  issues.forEach((issue) => {
    const t = templates[issue.title]
    if (!t || seen.has(t.title)) return
    seen.add(t.title)
    recs.push({ id: nextId('rec'), title: t.title, why: t.why, category: issue.category })
  })

  return recs
}

function deriveChecklist(data: ResumeData): AtsChecklistItem[] {
  const p = data.personal
  return [
    { id: 'linkedin', label: 'Add LinkedIn', done: !!p.linkedin, section: 'personal' },
    { id: 'portfolio', label: 'Add Portfolio', done: !!(p.portfolio || p.website), section: 'personal' },
    { id: 'github', label: 'Add GitHub', done: !!p.github, section: 'personal' },
    { id: 'certifications', label: 'Add Certifications', done: data.certifications.length > 0, section: 'certifications' },
    { id: 'achievements', label: 'Add Achievements', done: data.achievements.length > 0, section: 'achievements' },
    { id: 'actionVerbs', label: 'Use Strong Action Verbs', done: data.experience.length > 0 && allBulletsFlat(data.experience).every((b) => !WEAK_VERB_PATTERN.test(b.text.trim())), section: 'experience' },
    { id: 'metrics', label: 'Add Metrics to Bullet Points', done: allBulletsFlat(data.experience).some((b) => METRIC_PATTERN.test(b.text)), section: 'experience' },
    { id: 'summary', label: 'Improve Summary', done: countWords(data.summary) >= 15, section: 'summary' },
    { id: 'skills', label: 'Improve Skills', done: data.technicalSkills.length >= 6, section: 'skills' },
    { id: 'projects', label: 'Improve Projects', done: data.projects.length > 0 && data.projects.every((p2) => countWords(p2.description) >= 10), section: 'projects' },
  ]
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

export function analyzeResume(resume: Resume): AtsAnalysisResult {
  const issues: AtsIssue[] = []
  const data = resume.data

  const keywords = analyzeKeywords(data)

  const sections: AtsSectionScore[] = [
    scoreFormatting(resume, issues),
    scoreStructure(resume),
    scoreContact(data, issues),
    scoreSummary(data, issues),
    scoreExperience(data, issues),
    scoreProjects(data, issues),
    scoreSkills(data, issues),
    scoreEducation(data),
    scoreCertifications(data, issues),
    scoreGrammar(data, issues),
    scoreKeywords(data, keywords, issues),
    scoreCompatibility(resume),
  ]

  const overallScore = clamp(Math.round(sections.reduce((s, sec) => s + sec.score, 0) / sections.length))
  const { strengths, weaknesses } = deriveStrengthsWeaknesses(sections, data)

  return {
    overallScore,
    rating: ratingFor(overallScore),
    sections,
    issues,
    recommendations: deriveRecommendations(issues),
    checklist: deriveChecklist(data),
    analytics: computeAnalytics(resume, sections),
    keywords,
    strengths,
    weaknesses,
    compatibility: deriveCompatibility(resume, overallScore),
  }
}

export { gatherFullText, matchKeyword, allBulletsFlat }
