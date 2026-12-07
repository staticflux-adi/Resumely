import { DEFAULT_THEME, Resume, TemplateId } from '@/types/resume'
import { buildSampleData } from '@/utils/sampleBuilder'
import { SAMPLE_SPECS } from './sampleSpecs'
import { COLOR_THEMES, ColorKey, themePatch } from './colorThemes'

export type TemplateGroup =
  | 'Engineering'
  | 'Data & AI'
  | 'Cloud & Security'
  | 'Design'
  | 'Business'
  | 'Early Career'
  | 'Core Engineering'
  | 'Education & Health'

export const TEMPLATE_GROUPS: TemplateGroup[] = [
  'Engineering', 'Data & AI', 'Cloud & Security', 'Design', 'Business', 'Early Career', 'Core Engineering', 'Education & Health',
]

export interface CatalogTemplate {
  id: string
  name: string
  category: string
  group: TemplateGroup
  layout: TemplateId
  atsScore: number
  bestFor: string
  colorKey: ColorKey
  colorLabel: string
}

/** Estimated parse-friendliness of each layout (single-column, no icons = higher). */
const LAYOUT_ATS: Record<TemplateId, number> = {
  'classic-ats': 98, professional: 94, minimal: 93, executive: 91, bold: 90, modern: 84, creative: 78,
}

// [slug, display name, category, group, layout, color, best for]
const ROWS: [string, string, string, TemplateGroup, TemplateId, ColorKey, string][] = [
  ['frontend-developer', 'Pixel Perfect', 'Frontend Developer', 'Engineering', 'modern', 'indigo', 'UI-focused engineers working in React, Vue or Angular'],
  ['backend-developer', 'Server Stack', 'Backend Developer', 'Engineering', 'professional', 'slate', 'API, database and microservice engineers'],
  ['full-stack-developer', 'Full Spectrum', 'Full Stack Developer', 'Engineering', 'minimal', 'violet', 'Developers who own features end to end'],
  ['android-developer', 'Droid', 'Android Developer', 'Engineering', 'modern', 'emerald', 'Kotlin and Jetpack Compose developers'],
  ['ios-developer', 'Orbit', 'iOS Developer', 'Engineering', 'minimal', 'sky', 'Swift and SwiftUI developers'],
  ['software-engineer', 'Compiler', 'Software Engineer', 'Engineering', 'classic-ats', 'navy', 'General software roles screened by ATS'],
  ['java-developer', 'Bytecode', 'Java Developer', 'Engineering', 'professional', 'crimson', 'Enterprise and Spring Boot developers'],
  ['python-developer', 'Syntax', 'Python Developer', 'Engineering', 'bold', 'teal', 'Backend, automation and scripting roles'],
  ['react-developer', 'Component', 'React Developer', 'Engineering', 'modern', 'sky', 'React and TypeScript product teams'],
  ['nodejs-developer', 'Event Loop', 'Node.js Developer', 'Engineering', 'professional', 'emerald', 'API and real-time service developers'],
  ['ai-engineer', 'Inference', 'AI Engineer', 'Data & AI', 'modern', 'violet', 'LLM, RAG and applied AI product roles'],
  ['machine-learning-engineer', 'Model Maker', 'Machine Learning Engineer', 'Data & AI', 'professional', 'indigo', 'ML engineers shipping models to production'],
  ['data-scientist', 'Insight', 'Data Scientist', 'Data & AI', 'modern', 'sky', 'Modeling, experimentation and analytics roles'],
  ['data-analyst', 'Clear Metrics', 'Data Analyst', 'Data & AI', 'minimal', 'teal', 'SQL, BI and reporting roles'],
  ['devops-engineer', 'Pipeline', 'DevOps Engineer', 'Cloud & Security', 'classic-ats', 'slate', 'CI/CD, Kubernetes and automation roles'],
  ['cloud-engineer', 'Skyline', 'Cloud Engineer', 'Cloud & Security', 'professional', 'sky', 'AWS, Azure and infrastructure roles'],
  ['cyber-security', 'Sentinel', 'Cyber Security', 'Cloud & Security', 'bold', 'crimson', 'SOC, pentesting and security analyst roles'],
  ['ui-ux-designer', 'Canvas', 'UI UX Designer', 'Design', 'creative', 'rose', 'Designers showing research and visual craft'],
  ['product-designer', 'Studio', 'Product Designer', 'Design', 'creative', 'violet', 'Product designers in SaaS and consumer apps'],
  ['graphic-designer', 'Palette', 'Graphic Designer', 'Design', 'creative', 'amber', 'Brand, print and social designers'],
  ['business-analyst', 'Requirements', 'Business Analyst', 'Business', 'professional', 'navy', 'Requirements, process and reporting roles'],
  ['product-manager', 'Roadmap', 'Product Manager', 'Business', 'executive', 'indigo', 'PMs and product owners'],
  ['marketing', 'Campaign', 'Marketing', 'Business', 'creative', 'rose', 'Digital, content and growth marketers'],
  ['finance', 'Ledger', 'Finance', 'Business', 'executive', 'navy', 'Analysts, accountants and FP&A roles'],
  ['hr', 'People First', 'HR', 'Business', 'professional', 'teal', 'Recruiters and HR generalists'],
  ['mba', 'Boardroom', 'MBA', 'Business', 'executive', 'crimson', 'Post-MBA strategy and management roles'],
  ['sales', 'Closer', 'Sales', 'Business', 'bold', 'emerald', 'B2B and field sales professionals'],
  ['customer-support', 'Helpline', 'Customer Support', 'Business', 'modern', 'teal', 'Support, success and service desk roles'],
  ['student', 'Campus', 'Student', 'Early Career', 'minimal', 'indigo', 'Students with projects but little experience'],
  ['fresher', 'First Step', 'Fresher', 'Early Career', 'modern', 'emerald', 'Recent graduates applying for first roles'],
  ['intern', 'Launchpad', 'Intern', 'Early Career', 'minimal', 'amber', 'Internship and trainee applications'],
  ['mechanical-engineer', 'Blueprint', 'Mechanical Engineer', 'Core Engineering', 'professional', 'slate', 'Design, manufacturing and CAD roles'],
  ['civil-engineer', 'Foundation', 'Civil Engineer', 'Core Engineering', 'bold', 'amber', 'Site, structural and estimation roles'],
  ['electrical-engineer', 'Circuit', 'Electrical Engineer', 'Core Engineering', 'classic-ats', 'sky', 'Power, controls and automation roles'],
  ['teacher', 'Classroom', 'Teacher', 'Education & Health', 'classic-ats', 'emerald', 'School teachers and educators'],
  ['medical', 'Clinical', 'Medical', 'Education & Health', 'classic-ats', 'teal', 'Doctors, nurses and clinical staff'],
  ['research', 'Hypothesis', 'Research', 'Education & Health', 'minimal', 'navy', 'Researchers and academics'],
]

export const CATALOG: CatalogTemplate[] = ROWS.map(([id, name, category, group, layout, colorKey, bestFor]) => ({
  id, name, category, group, layout, colorKey, bestFor,
  colorLabel: COLOR_THEMES[colorKey].label,
  atsScore: LAYOUT_ATS[layout],
}))

const resumeCache = new Map<string, Resume>()

/** A complete sample resume for this template (memoized so previews stay cheap). */
export function getCatalogResume(tpl: CatalogTemplate): Resume {
  const cached = resumeCache.get(tpl.id)
  if (cached) return cached
  const index = CATALOG.findIndex((t) => t.id === tpl.id)
  const now = new Date().toISOString()
  const resume: Resume = {
    id: `sample_${tpl.id}`,
    name: `${tpl.category} Sample`,
    createdAt: now,
    updatedAt: now,
    template: tpl.layout,
    theme: { ...DEFAULT_THEME, ...themePatch(tpl.colorKey) },
    data: buildSampleData(SAMPLE_SPECS[tpl.id], index),
  }
  resumeCache.set(tpl.id, resume)
  return resume
}
