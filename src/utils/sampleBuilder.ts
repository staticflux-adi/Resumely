import { ResumeData, SkillItem, blankResumeData } from '@/types/resume'
import { uid } from '@/utils/id'

export interface SampleSpec {
  name: string
  title: string
  city: string
  gh?: boolean
  web?: string
  summary: string
  exp?: [role: string, company: string, location: string, start: string, end: string, bullets: string][]
  edu: [school: string, degree: string, field: string, start: string, end: string, grade: string][]
  proj?: [name: string, tech: string, description: string, link?: string][]
  tech: string
  soft?: string
  cert?: [name: string, issuer: string, date: string][]
  ach?: [title: string, description: string][]
  lang?: string
  interests?: string
}

const LEVELS = [5, 4, 4, 5, 3, 4, 3, 4]

function toSkills(csv: string): SkillItem[] {
  return csv
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((name, i) => ({ id: uid('skill'), name, level: LEVELS[i % LEVELS.length] }))
}

/** Turns a compact sample spec into full ResumeData with realistic fictional details. */
export function buildSampleData(spec: SampleSpec, index: number): ResumeData {
  const data = blankResumeData()
  const [first, ...rest] = spec.name.split(' ')
  const last = rest.join(' ')
  const handle = spec.name.toLowerCase().replace(/[^a-z]+/g, '')

  data.personal = {
    firstName: first,
    lastName: last,
    title: spec.title,
    email: `${first.toLowerCase()}.${(rest[rest.length - 1] || 'sample').toLowerCase()}@example.com`,
    phone: `+91 98765 ${String(10000 + index * 137).slice(-5)}`,
    address: spec.city,
    website: spec.web ?? '',
    linkedin: `linkedin.com/in/${handle}`,
    github: spec.gh ? `github.com/${handle}` : '',
    portfolio: '',
  }
  data.summary = spec.summary
  data.experience = (spec.exp ?? []).map(([jobTitle, company, location, startDate, endDate, bullets]) => ({
    id: uid('exp'), jobTitle, company, location, startDate,
    endDate: endDate === 'Present' ? '' : endDate,
    current: endDate === 'Present',
    description: '',
    bullets: bullets.split('|').map((b) => b.trim()),
  }))
  data.education = spec.edu.map(([school, degree, field, startDate, endDate, grade]) => ({
    id: uid('edu'), school, degree, field, startDate, endDate, grade, description: '',
  }))
  data.projects = (spec.proj ?? []).map(([name, technologies, description, link]) => ({
    id: uid('proj'), name, technologies, description, githubLink: link ?? '', liveLink: '',
  }))
  data.technicalSkills = toSkills(spec.tech)
  data.softSkills = toSkills(spec.soft ?? 'Communication, Teamwork, Problem Solving')
  data.certifications = (spec.cert ?? []).map(([name, issuer, date]) => ({ id: uid('cert'), name, issuer, date }))
  data.achievements = (spec.ach ?? []).map(([title, description]) => ({ id: uid('ach'), title, description }))
  data.languages = (spec.lang ?? 'English:Fluent').split(',').map((entry) => {
    const [name, level] = entry.split(':').map((s) => s.trim())
    return { id: uid('lang'), name, proficiency: (level as 'Basic' | 'Conversational' | 'Fluent' | 'Native') || 'Fluent' }
  })
  data.interests = (spec.interests ?? '').split(',').map((s) => s.trim()).filter(Boolean)
  return data
}
