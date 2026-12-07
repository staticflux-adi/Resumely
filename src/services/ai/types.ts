export type AiTone = 'professional' | 'technical' | 'executive' | 'creative' | 'concise' | 'ats'
export type AiLength = 'short' | 'medium' | 'detailed'

export type AiTask =
  | 'summary' | 'about' | 'objective'
  | 'experience' | 'internship' | 'project'
  | 'skills' | 'certification' | 'achievement'
  | 'leadership' | 'volunteer' | 'interests' | 'languages'
  | 'coverLetter' | 'interview'

export type AiEditAction = 'rewrite' | 'improve' | 'shorten' | 'expand' | 'grammar' | 'ats' | 'professional'

export interface AiContext {
  name?: string
  title?: string
  skills?: string[]
}

export interface AiGenerateRequest {
  task: AiTask
  prompt: string
  tone: AiTone
  length: AiLength
  context?: AiContext
}

export interface AiResult {
  items: string[]
  /** Parallel to items: items sharing a group are alternatives for the same point. */
  groups: number[]
  format: 'paragraph' | 'bullets' | 'list'
  source: 'local' | 'remote'
  note?: string
}

export interface AiProvider {
  id: 'local' | 'remote'
  generate(req: AiGenerateRequest): Promise<AiResult>
  edit(text: string, action: AiEditAction, tone: AiTone): Promise<string>
}

export interface TaskMeta {
  id: AiTask
  label: string
  group: 'Resume content' | 'Career tools'
  placeholder: string
  format: AiResult['format']
}

export const TASKS: TaskMeta[] = [
  { id: 'summary', label: 'Professional Summary', group: 'Resume content', format: 'paragraph', placeholder: 'e.g. I am a Frontend Developer with 3 years of experience. I know React and TypeScript.' },
  { id: 'about', label: 'About Me', group: 'Resume content', format: 'paragraph', placeholder: 'e.g. I am a Data Analyst who enjoys SQL and Power BI.' },
  { id: 'objective', label: 'Career Objective', group: 'Resume content', format: 'paragraph', placeholder: 'e.g. I am a fresher Python Developer looking for my first role.' },
  { id: 'experience', label: 'Work Experience Bullets', group: 'Resume content', format: 'bullets', placeholder: 'e.g. I built an eCommerce website. I led a team of 3 developers.' },
  { id: 'internship', label: 'Internship Description', group: 'Resume content', format: 'bullets', placeholder: 'e.g. I completed an AI internship. I built a chatbot using Python.' },
  { id: 'project', label: 'Project Description', group: 'Resume content', format: 'paragraph', placeholder: 'e.g. I built a weather app with React and OpenWeather API.' },
  { id: 'skills', label: 'Skills Suggestions', group: 'Resume content', format: 'list', placeholder: 'e.g. I am a React Developer.' },
  { id: 'certification', label: 'Certification Description', group: 'Resume content', format: 'bullets', placeholder: 'e.g. AWS Certified Cloud Practitioner' },
  { id: 'achievement', label: 'Achievements', group: 'Resume content', format: 'bullets', placeholder: 'e.g. I won a college hackathon.' },
  { id: 'leadership', label: 'Leadership Experience', group: 'Resume content', format: 'bullets', placeholder: 'e.g. I was the coding club lead and organized 6 workshops.' },
  { id: 'volunteer', label: 'Volunteer Experience', group: 'Resume content', format: 'bullets', placeholder: 'e.g. I taught coding basics to school students on weekends.' },
  { id: 'interests', label: 'Interests', group: 'Resume content', format: 'list', placeholder: 'e.g. photography, chess, open source' },
  { id: 'languages', label: 'Languages', group: 'Resume content', format: 'list', placeholder: 'e.g. English (fluent), Hindi (native), Marathi' },
  { id: 'coverLetter', label: 'Cover Letter', group: 'Career tools', format: 'paragraph', placeholder: 'First line: job and company, e.g. Frontend Developer at Acme. Then add 2–3 things you have done.' },
  { id: 'interview', label: 'Interview Preparation Tips', group: 'Career tools', format: 'list', placeholder: 'e.g. Frontend Developer' },
]

export const TONES: { id: AiTone; label: string }[] = [
  { id: 'professional', label: 'Professional' },
  { id: 'technical', label: 'Technical' },
  { id: 'executive', label: 'Executive' },
  { id: 'creative', label: 'Creative' },
  { id: 'concise', label: 'Concise' },
  { id: 'ats', label: 'ATS Optimized' },
]

export const LENGTHS: { id: AiLength; label: string }[] = [
  { id: 'short', label: 'Short' },
  { id: 'medium', label: 'Medium' },
  { id: 'detailed', label: 'Detailed' },
]

export const EDIT_ACTIONS: { id: AiEditAction; label: string }[] = [
  { id: 'rewrite', label: 'Rewrite' },
  { id: 'improve', label: 'Improve' },
  { id: 'shorten', label: 'Shorten' },
  { id: 'expand', label: 'Expand' },
  { id: 'grammar', label: 'Fix Grammar' },
  { id: 'ats', label: 'Make ATS Friendly' },
  { id: 'professional', label: 'Make More Professional' },
]
