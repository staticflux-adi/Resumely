import { ALL_TECHNICAL_KEYWORDS, WEAK_TO_STRONG, WEAK_VERB_PATTERN, METRIC_PATTERN } from '@/utils/ats/keywordDictionary'
import { matchKeyword } from '@/utils/ats/analyzeResume'
import { AiContext, AiEditAction, AiGenerateRequest, AiLength, AiResult, AiTask, AiTone } from './types'

// The on-device engine never invents facts, numbers or employers. It reshapes what
// the user wrote and leaves clearly marked [bracketed] blanks for details only they know.

// ---------------------------------------------------------------- helpers

const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s)
const lowerFirst = (s: string) => (s ? s.charAt(0).toLowerCase() + s.slice(1) : s)
const stripEnd = (s: string) => s.replace(/[\s.;,:]+$/g, '').trim()
const titleCase = (s: string) => s.replace(/\b([a-z])/g, (m) => m.toUpperCase())
const article = (word: string) => (/^[aeiou]/i.test(word.trim()) ? 'an' : 'a')
const unique = <T,>(items: T[]) => [...new Set(items)]

function listJoin(items: string[]): string {
  if (items.length <= 1) return items[0] ?? ''
  if (items.length === 2) return `${items[0]} and ${items[1]}`
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

const AMBIGUOUS_SKILLS = new Set(['C', 'R', 'Go', 'Render', 'Railway'])
const EXTRA_SKILLS = [
  'HTML', 'CSS', 'Figma', 'Excel', 'Power BI', 'Tableau', 'SEO', 'Salesforce', 'Jira', 'Agile', 'Scrum',
  'SolidWorks', 'AutoCAD', 'Photoshop', 'Illustrator', 'Machine Learning', 'Deep Learning', 'NLP',
  'LangChain', 'REST APIs', 'Kotlin', 'Flutter', 'Jetpack Compose', 'SwiftUI',
]

function detectSkills(text: string, context?: AiContext): string[] {
  const found = [...ALL_TECHNICAL_KEYWORDS, ...EXTRA_SKILLS].filter((k) => !AMBIGUOUS_SKILLS.has(k) && matchKeyword(text, k))
  return unique([...found, ...(context?.skills ?? []).filter((s) => matchKeyword(text, s))])
}

function extractRole(prompt: string, context?: AiContext): string {
  const m = prompt.match(
    /\bI(?:'m|’m|\s+am)\s+(?:an?\s+|the\s+)?([^.,;\n]+?)(?=\s+(?:with|who|and|skilled|having|at|in|specializing|currently|looking|seeking|based)\b|[.,;\n]|$)/i,
  )
  if (m && m[1].trim().length > 1) return titleCase(m[1].trim())
  if (context?.title) return context.title
  return ''
}

function extractYears(prompt: string): string {
  const m = prompt.match(/(\d+)\+?\s*(?:years?|yrs?)/i)
  if (!m) return ''
  const n = Number(m[1])
  return `${n} year${n === 1 ? '' : 's'}`
}

const FOCUS: [RegExp, string][] = [
  [/student|intern|fresher|graduate|trainee/i, 'learning quickly and applying new skills to real projects'],
  [/full.?stack/i, 'delivering features end to end across the stack'],
  [/front|react|angular|vue|ui developer|web developer/i, 'building responsive, accessible and maintainable user interfaces'],
  [/data scien|machine learning|\bml\b|\bai\b|artificial/i, 'turning data into models and insights that support decisions'],
  [/data analy|business analy|\bbi\b/i, 'turning data into clear, actionable insights'],
  [/devops|cloud|\bsre\b|infrastructure/i, 'automating delivery pipelines and keeping infrastructure reliable'],
  [/security|cyber/i, 'protecting systems through proactive detection and response'],
  [/android|ios|mobile|flutter/i, 'building smooth, high-quality mobile applications'],
  [/back|api|node|java|python|server|software|engineer|developer/i, 'designing reliable APIs and scalable software'],
  [/design|ux|\bui\b/i, 'creating intuitive, user-centred experiences'],
  [/market|seo|brand|content/i, 'growing audiences through data-informed campaigns'],
  [/sales|account/i, 'building relationships and exceeding targets'],
  [/teach|educat|lectur/i, 'helping learners build confidence and understanding'],
  [/manager|product|lead/i, 'aligning teams and priorities to deliver measurable outcomes'],
]
const focusFor = (role: string) =>
  FOCUS.find(([re]) => re.test(role))?.[1] ?? 'delivering high-quality work and collaborating effectively'

const ROLE_SKILLS: [RegExp, string[]][] = [
  [/full.?stack/i, ['JavaScript', 'TypeScript', 'React', 'Node.js', 'PostgreSQL', 'REST APIs', 'Docker', 'Git', 'CI/CD', 'MongoDB']],
  [/front|react|angular|vue|web/i, ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Tailwind CSS', 'Redux', 'REST APIs', 'Git', 'Responsive Design', 'Accessibility', 'Jest']],
  [/data scien|machine learning|\bml\b|\bai\b|artificial/i, ['Python', 'pandas', 'NumPy', 'scikit-learn', 'TensorFlow', 'PyTorch', 'SQL', 'Machine Learning', 'Statistics', 'Data Visualization', 'Jupyter', 'Git']],
  [/data analy|business analy/i, ['SQL', 'Excel', 'Power BI', 'Tableau', 'Python', 'Data Cleaning', 'Statistics', 'Dashboards', 'Google Sheets']],
  [/devops|cloud|\bsre\b/i, ['AWS', 'Docker', 'Kubernetes', 'Terraform', 'CI/CD', 'Linux', 'Jenkins', 'GitHub Actions', 'Monitoring', 'Bash', 'Ansible']],
  [/security|cyber/i, ['Network Security', 'SIEM', 'Penetration Testing', 'OWASP Top 10', 'Wireshark', 'Nmap', 'Incident Response', 'Linux', 'Risk Assessment']],
  [/design|ux|\bui\b/i, ['Figma', 'User Research', 'Wireframing', 'Prototyping', 'Design Systems', 'Usability Testing', 'Typography', 'Accessibility']],
  [/android|ios|mobile|flutter/i, ['Kotlin', 'Swift', 'Flutter', 'Jetpack Compose', 'SwiftUI', 'REST APIs', 'Firebase', 'Git', 'MVVM']],
  [/back|api|node|java|python|server|software|engineer|developer/i, ['Python', 'Java', 'Node.js', 'REST APIs', 'SQL', 'PostgreSQL', 'Docker', 'Git', 'Microservices', 'System Design', 'CI/CD', 'Redis']],
  [/market|seo|brand|content/i, ['SEO', 'Google Analytics', 'Content Strategy', 'Social Media', 'Email Marketing', 'Google Ads', 'Copywriting', 'A/B Testing', 'CRM']],
  [/sales|account/i, ['Lead Generation', 'CRM', 'Negotiation', 'Prospecting', 'Salesforce', 'Presentations', 'Account Management', 'Cold Outreach']],
  [/financ|account/i, ['Financial Modeling', 'Excel', 'Budgeting', 'Forecasting', 'Variance Analysis', 'Reporting', 'Power BI']],
  [/\bhr\b|human resource|recruit/i, ['Recruitment', 'Onboarding', 'Employee Engagement', 'HRIS', 'Performance Management', 'Labour Law']],
  [/teach|educat/i, ['Lesson Planning', 'Classroom Management', 'Curriculum Design', 'Assessment', 'Differentiated Instruction', 'Google Classroom']],
  [/product|manager/i, ['Roadmapping', 'User Research', 'Agile', 'Jira', 'A/B Testing', 'SQL', 'Stakeholder Management', 'OKRs']],
  [/mechanical|civil|electrical/i, ['AutoCAD', 'SolidWorks', 'MATLAB', 'Project Management', 'GD&T', 'Quality Control', 'Technical Drawing']],
  [/student|fresher|intern|graduate/i, ['Python', 'Java', 'C++', 'HTML', 'CSS', 'JavaScript', 'SQL', 'Git', 'Data Structures', 'Problem Solving']],
]
const GENERIC_SKILLS = ['Communication', 'Problem Solving', 'Teamwork', 'Time Management', 'Adaptability', 'Critical Thinking']

const LENGTH_INDEX: Record<AiLength, number> = { short: 1, medium: 2, detailed: 3 }

// ---------------------------------------------------------------- paragraphs

function summaryVariants(task: 'summary' | 'about' | 'objective', req: AiGenerateRequest): string[] {
  const { prompt, tone, length, context } = req
  const roleRaw = extractRole(prompt, context)
  const role = roleRaw || 'Professional'
  const years = extractYears(prompt)
  const skills = detectSkills(prompt, context).slice(0, tone === 'concise' ? 3 : 5)
  const s = listJoin(skills)
  const w = years ? ` with ${years} of experience` : ''
  const focus = focusFor(role)
  const level = LENGTH_INDEX[length]
  const sentenceCount = tone === 'concise' ? Math.min(level, 2) : level

  if (task === 'about') {
    const verb = tone === 'creative' ? 'love' : tone === 'executive' ? 'focus on' : 'enjoy'
    const focusLine = tone === 'technical' ? `I enjoy ${focus} and keeping systems maintainable.` : `I ${verb} ${focus}.`
    const openers = [
      `I am ${article(role)} ${role}${w}${s ? ` who works with ${s}` : ''}.`,
      `I'm ${article(role)} ${role}${w}${s ? `, comfortable with ${s}` : ''}.`,
      `As ${article(role)} ${role}${w}, I${s ? ` work with ${s}` : ' take pride in my craft'}.`,
    ]
    const tail = 'I like to keep learning and to share what I pick up with the people I work with.'
    return openers.map((o) => [o, focusLine, tail].slice(0, sentenceCount).join(' '))
  }

  if (task === 'objective') {
    const skillsPart = s ? ` skills in ${s}` : ' skills'
    const options = [
      `Seeking ${article(role)} ${role} role where I can apply my${skillsPart} and contribute to ${focus}.`,
      `To grow as ${article(role)} ${role} at a forward-thinking organization by ${focus}.`,
      `Motivated ${role.toLowerCase()}${w} aiming to use my${skillsPart} to contribute to ${focus}.`,
    ]
    const tail = 'I am eager to learn, take ownership and add value from day one.'
    return options.map((o) => (sentenceCount >= 2 ? `${o} ${tail}` : o))
  }

  const foundation = (phrase: string) => (s ? `${role}${w ? `${w} and` : ' with'} ${phrase} ${s}.` : `${role}${w}.`)
  const openersByTone: Record<AiTone, string[]> = {
    professional: [
      `${role}${w}${s ? `, skilled in ${s}` : ''}.`,
      foundation('a solid foundation in'),
      `${role}${w}${s ? `, working with ${s}` : ''}.`,
    ],
    technical: [
      `${role}${w}${s ? `, specializing in ${s}` : ''}.`,
      `${role}${w}${s ? `; core stack: ${s}` : ''}.`,
      foundation('hands-on experience in'),
    ],
    executive: [
      `Results-driven ${role}${w}${s ? `, with strengths in ${s}` : ''}.`,
      `Outcome-focused ${role}${w}${s ? `, leveraging ${s}` : ''}.`,
      `${role}${w} who takes ownership of outcomes${s ? `, with depth in ${s}` : ''}.`,
    ],
    creative: [
      `${role}${w} who turns ideas into polished, user-friendly work${s ? ` using ${s}` : ''}.`,
      `Curious, hands-on ${role.toLowerCase()}${w}${s ? `, crafting solutions with ${s}` : ''}.`,
      `${role}${w}${s ? `, blending ${s} with a keen eye for detail` : ', with a keen eye for detail'}.`,
    ],
    concise: [
      `${role}${w}${s ? `, skilled in ${s}` : ''}.`,
      `${role}.${s ? ` Skills: ${s}.` : ''}`,
      `${role}${w}.`,
    ],
    ats: [
      `${role}${w}. Core skills: ${s || '[add key skills]'}.`,
      `${role}${w}${s ? `, proficient in ${s}` : ''}.`,
      `Skilled ${role.toLowerCase()}${w}${s ? `; keywords: ${s}` : ''}.`,
    ],
  }
  const focusByTone: Record<AiTone, string> = {
    professional: `Focused on ${focus} and collaborating effectively with cross-functional teams.`,
    technical: `Focused on ${focus}, with attention to quality, testing and maintainability.`,
    executive: `Committed to ${focus}, with an emphasis on business impact.`,
    creative: `Passionate about ${focus} and bringing fresh ideas to every project.`,
    concise: `Focus: ${focus}.`,
    ats: `Focused on ${focus}.`,
  }
  const closing = tone === 'executive'
    ? 'Seeking opportunities to drive impact and lead meaningful initiatives.'
    : 'Seeking opportunities to contribute to impactful products and continue growing.'

  return openersByTone[tone].map((o) => [o, focusByTone[tone], closing].slice(0, sentenceCount).join(' '))
}

// ---------------------------------------------------------------- bullets

const PAST: Record<string, string> = {
  build: 'Built', built: 'Built', develop: 'Developed', developed: 'Developed', create: 'Created', created: 'Created',
  design: 'Designed', designed: 'Designed', implement: 'Implemented', implemented: 'Implemented', lead: 'Led', led: 'Led',
  manage: 'Managed', managed: 'Managed', complete: 'Completed', completed: 'Completed', launch: 'Launched', launched: 'Launched',
  write: 'Authored', wrote: 'Authored', deliver: 'Delivered', delivered: 'Delivered', improve: 'Improved', improved: 'Improved',
  organize: 'Organized', organized: 'Organized', organised: 'Organized', analyze: 'Analyzed', analyzed: 'Analyzed', test: 'Tested',
  tested: 'Tested', deploy: 'Deployed', deployed: 'Deployed', teach: 'Taught', taught: 'Taught', train: 'Trained', trained: 'Trained',
  win: 'Won', won: 'Won', mentor: 'Mentored', mentored: 'Mentored', maintain: 'Maintained', maintained: 'Maintained',
  optimize: 'Optimized', optimized: 'Optimized', automate: 'Automated', automated: 'Automated', conduct: 'Conducted',
  conducted: 'Conducted', coordinate: 'Coordinated', coordinated: 'Coordinated', present: 'Presented', presented: 'Presented',
  research: 'Researched', researched: 'Researched', participate: 'Participated', participated: 'Participated',
  volunteer: 'Volunteered', volunteered: 'Volunteered', collaborate: 'Collaborated', collaborated: 'Collaborated',
  integrate: 'Integrated', integrated: 'Integrated', fix: 'Fixed', fixed: 'Fixed', refactor: 'Refactored', refactored: 'Refactored',
  migrate: 'Migrated', migrated: 'Migrated', handle: 'Handled', handled: 'Handled', support: 'Supported', supported: 'Supported',
  earn: 'Earned', earned: 'Earned', pass: 'Passed', passed: 'Passed', secure: 'Secured', secured: 'Secured', founded: 'Founded',
  started: 'Started', start: 'Started', joined: 'Joined', join: 'Joined', explained: 'Explained',
}

const GERUNDS: Record<string, string> = {}
Object.keys(PAST).forEach((base) => {
  if (/ed$/.test(base) || base === 'led' || base === 'won' || base === 'wrote' || base === 'built' || base === 'taught') return
  GERUNDS[`${base}ing`] = PAST[base]
  GERUNDS[`${base.replace(/e$/, '')}ing`] = PAST[base]
})

/** Swaps a vague opener ("responsible for", "helped with") for a strong verb, keeping every fact after it. */
function applyWeakOpener(text: string): string {
  const weak = text.match(WEAK_VERB_PATTERN)
  if (!weak) return text
  const replacement = WEAK_TO_STRONG[weak[0].toLowerCase()]
  if (!replacement) return text
  const rest = text.slice(weak[0].length).trim()
  const [next, ...others] = rest.split(/\s+/)
  const past = GERUNDS[(next ?? '').toLowerCase()]
  return past ? `${past} ${others.join(' ')}`.trim() : `${replacement} ${rest}`
}

/** Only verbs that describe hands-on technical work may be paired with a detected tool. */
const TECH_VERBS = new Set(['Built', 'Developed', 'Created', 'Designed', 'Implemented', 'Engineered', 'Crafted', 'Deployed', 'Integrated', 'Automated', 'Optimized', 'Refactored', 'Migrated', 'Tested', 'Maintained', 'Fixed', 'Authored'])

const TONE_VERB: Partial<Record<AiTone, Record<string, string>>> = {
  technical: { Built: 'Engineered', Created: 'Developed' },
  executive: { Built: 'Delivered', Created: 'Delivered', Developed: 'Delivered' },
  creative: { Built: 'Crafted', Created: 'Crafted' },
}

function toBulletBase(fact: string, tone: AiTone): string | null {
  let t = fact.trim().replace(/^[-•*\d.)\s]+/, '').replace(/^(?:and|then|also)\s+/i, '')
  t = t.replace(/^I(?:['’]ve|\s+have|\s+had|\s+also|\s+successfully|\s+recently)?\s+/i, '')
  if (t.length < 3) return null

  t = applyWeakOpener(t)

  const asRole = t.match(/^(?:am|was|worked)\s+(?:as\s+)?(an?\s+.+)$/i)
  if (asRole) t = `Worked as ${asRole[1]}`
  const knows = t.match(/^(?:know|knew|use|used|work with|worked with)\s+(.+)$/i)
  if (knows) t = `Worked with ${knows[1]}`

  const first = t.split(/\s+/)[0].toLowerCase().replace(/[^a-z_]/g, '')
  if (PAST[first]) t = `${PAST[first]} ${t.split(/\s+/).slice(1).join(' ')}`
  t = cap(t.trim())

  const verb = t.split(/\s+/)[0]
  const swap = TONE_VERB[tone]?.[verb]
  if (swap) t = `${swap} ${t.split(/\s+/).slice(1).join(' ')}`
  return stripEnd(t)
}

function splitFacts(prompt: string): string[] {
  return prompt
    .split(/[\n.;!?]+/)
    .flatMap((part) => part.split(/\s+and\s+(?=I\s)/i))
    .map((p) => p.trim())
    .filter((p) => p.length > 2)
}

const OUTCOME_HINT: Partial<Record<AiTask, string>> = {
  experience: 'users reached, time saved or performance gain',
  internship: 'what you delivered or learned',
  project: 'users, speed or accuracy',
  leadership: 'team size or results',
  volunteer: 'people helped or hours given',
  achievement: 'event, scale or rank',
}

function bulletsFromFacts(req: AiGenerateRequest): { items: string[]; groups: number[] } {
  const { prompt, tone, length, task, context } = req
  const skills = detectSkills(prompt, context)
  const items: string[] = []
  const groups: number[] = []
  const hint = OUTCOME_HINT[task] ?? 'a measurable result'
  const level = tone === 'concise' ? 1 : LENGTH_INDEX[length]

  splitFacts(prompt).slice(0, 6).forEach((fact, idx) => {
    let base = toBulletBase(fact, tone)
    if (!base) return
    if (task === 'internship' && !/intern/i.test(base)) base = `${base} during my internship`
    const technical = TECH_VERBS.has(base.split(/\s+/)[0]) && !/\b(using|with|via|through|in)\b/i.test(base)
    const missing = skills.filter((s) => !matchKeyword(base as string, s)).slice(0, 3)
    const withTech = technical && missing.length > 0 && tone !== 'concise' && !['volunteer', 'leadership', 'achievement'].includes(task)
      ? `${base} using ${listJoin(missing)}`
      : base
    const variants = [
      `${withTech}.`,
      `${withTech}, [add outcome: ${hint}].`,
      `${withTech} to [state the problem solved], resulting in [add a measurable result].`,
    ].slice(0, level)
    variants.forEach((v) => {
      items.push(tone === 'ats' && technical && skills.length > 0 && v === variants[0] ? `${v.slice(0, -1)} (${listJoin(skills.slice(0, 3))}).` : v)
      groups.push(idx)
    })
  })
  return { items: items.slice(0, 9), groups: groups.slice(0, 9) }
}

function projectVariants(req: AiGenerateRequest): string[] {
  const { prompt, tone, length, context } = req
  const skills = detectSkills(prompt, context)
  const facts = splitFacts(prompt)
  const base = facts.length ? toBulletBase(facts[0], tone) : null
  if (!base) return []
  const level = LENGTH_INDEX[length]
  const withTech = skills.length && !/\b(using|with|via|through)\b/i.test(base) && !skills.some((s) => matchKeyword(base, s)) ? `${base} using ${listJoin(skills.slice(0, 4))}` : base
  const sentences = [`${withTech}.`, 'Key features include [list the main features].', 'Deployed on [platform] and [add result or usage].']
  const first = sentences.slice(0, level).join(' ')
  const second = skills.length
    ? [`Built with ${listJoin(skills.slice(0, 4))}: ${lowerFirst(stripEnd(base))}.`, ...sentences.slice(1, level)].join(' ')
    : first
  return unique([first, second])
}

function certificationVariants(req: AiGenerateRequest): string[] {
  const name = stripEnd(req.prompt.trim().replace(/^I\s+(?:have\s+)?(?:completed|earned|passed|got|received)\s+(?:the\s+|my\s+)?/i, ''))
  if (!name) return []
  const level = LENGTH_INDEX[req.length]
  return [
    `Earned the ${name} certification, covering [key topics or skills validated].`,
    `Completed ${name}, building practical skills in [area] and applying them to [project or work].`,
    `${name} — issued by [issuer], [month year].`,
  ].slice(0, Math.max(1, level))
}

// ---------------------------------------------------------------- lists

function skillsList(req: AiGenerateRequest): string[] {
  const { prompt, length, context } = req
  const role = extractRole(prompt, context) || prompt
  const detected = detectSkills(prompt, context)
  const roleSkills = ROLE_SKILLS.find(([re]) => re.test(role))?.[1] ?? []
  const limit = { short: 6, medium: 9, detailed: 12 }[length]
  const pool = unique([...detected, ...roleSkills, ...(roleSkills.length ? [] : GENERIC_SKILLS)])
  return pool.slice(0, limit)
}

function splitList(prompt: string): string[] {
  return unique(prompt.split(/[,;\n]|\s+and\s+/i).map((s) => s.trim()).filter((s) => s.length > 1).map((s) => titleCase(s.replace(/^[-•*]\s*/, ''))))
}

// ---------------------------------------------------------------- career tools

function coverLetterVariants(req: AiGenerateRequest): string[] {
  const { prompt, tone, length, context } = req
  const lines = prompt.split('\n').map((l) => l.trim()).filter(Boolean)
  const head = lines[0] ?? ''
  const m = head.match(/^(?:I(?:'m|\s+am)\s+applying\s+(?:for|to)\s+)?(?:the\s+)?(.+?)\s+(?:position\s+|role\s+)?(?:at|@|with)\s+(.+?)$/i)
  const job = m ? stripEnd(m[1]) : ''
  const company = m ? stripEnd(m[2]) : ''
  const rest = m ? [...lines.slice(1)] : [...lines]
  const highlights = rest.flatMap((l) => splitFacts(l)).map((f) => toBulletBase(f, tone)).filter((b): b is string => !!b).slice(0, 3)
  const skills = unique([...detectSkills(prompt, context), ...(context?.skills ?? [])]).slice(0, 4)
  const name = context?.name?.trim() || '[Your Name]'
  const title = context?.title?.trim()
  const jobTxt = job || '[Job Title]'
  const companyTxt = company || '[Company]'
  const level = LENGTH_INDEX[length]

  const intro = (variant: number) => {
    const who = title ? ` As ${article(title)} ${title}${skills.length ? ` with experience in ${listJoin(skills)}` : ''}, I am excited about the opportunity to contribute to your team.` : ' I am excited about the opportunity to contribute to your team.'
    if (variant === 1) return `I was excited to see the ${jobTxt} opening at ${companyTxt}.${who}`
    if (tone === 'executive') return `I am pleased to submit my application for the ${jobTxt} position at ${companyTxt}.${who}`
    return `I am writing to express my interest in the ${jobTxt} position at ${companyTxt}.${who}`
  }
  const body = highlights.length
    ? `Some highlights from my background: ${highlights.map((h) => `I ${lowerFirst(h)}`).join('; ')}.`
    : '[Add two or three accomplishments that match the job description.]'
  const why = `What draws me to ${companyTxt} is [add one sentence about the company or team that genuinely interests you].`
  const close = `Thank you for your time and consideration. I would welcome the opportunity to discuss how I can contribute to ${company || 'your team'}.`

  return [0, 1].map((v) => {
    const paragraphs = level === 1 ? [intro(v), close] : level === 2 ? [intro(v), body, close] : [intro(v), body, why, close]
    return `Dear Hiring Manager,\n\n${paragraphs.join('\n\n')}\n\nSincerely,\n${name}`
  })
}

const GENERAL_TIPS = [
  'Research the company, its product and recent news so you can tie your answers to their goals.',
  'Prepare three or four stories using the STAR method (Situation, Task, Action, Result) from your own projects or jobs.',
  'Practice a 60-second introduction covering who you are, what you do best and why this role.',
  'Prepare two or three thoughtful questions about the team, how success is measured and the next steps.',
  'Be ready to explain every line on your resume — anything you list is fair game.',
  'For virtual interviews, test your audio, camera and connection beforehand.',
  'Send a short thank-you note within 24 hours, referring to something specific from the conversation.',
]

const ROLE_TIPS: [RegExp, string[]][] = [
  [/front|react|angular|vue|web|ui developer/i, ['Be ready to explain how the browser renders a page and how you would debug a slow or janky UI.', 'Review core JavaScript: closures, the event loop, promises and async/await.', 'Expect questions on state management, accessibility and responsive design.', 'Have a project ready to walk through, including a trade-off you made and why.']],
  [/back|api|node|java|python|server|software|engineer|developer/i, ['Review REST API design, authentication and error handling.', 'Brush up on database indexing, transactions and query optimization.', 'Be ready to discuss how you would scale a service and handle failures.', 'Practice explaining data structures and complexity out loud while you solve problems.']],
  [/data|analy|scien|machine|\bml\b|\bai\b/i, ['Practice SQL joins, window functions and aggregations.', 'Be prepared to walk through an analysis end to end: question, data cleaning, method, result.', 'Revisit statistics basics: distributions, hypothesis tests, bias and variance.', 'Prepare to explain a model or dashboard to a non-technical stakeholder.']],
  [/devops|cloud|security|cyber/i, ['Review networking basics, Linux fundamentals and how a request travels through your stack.', 'Be ready to describe an incident you handled: detection, response and what you changed afterwards.', 'Know the core services of one cloud provider well rather than many superficially.']],
  [/design|ux|\bui\b/i, ['Prepare a portfolio walkthrough that shows your process, trade-offs and outcomes — not just final screens.', 'Be ready to critique an existing product and explain how you would measure the improvement.', 'Explain how you work with engineers and handle feedback.']],
  [/product|manager|business|market|sales/i, ['Prepare examples of prioritizing under constraints and how you measured success.', 'Be ready to walk through a decision you made with incomplete data.', 'Know the key metrics for the role and how you would move them.']],
  [/teach|educat|student|fresher|intern/i, ['Prepare examples showing how you learn quickly and handle feedback.', 'Be ready to discuss projects or classroom experiences in detail, including what went wrong and what you learned.']],
]

function interviewTips(req: AiGenerateRequest): string[] {
  const role = extractRole(req.prompt, req.context) || req.prompt || req.context?.title || ''
  const specific = ROLE_TIPS.find(([re]) => re.test(role))?.[1] ?? []
  const limit = { short: 5, medium: 8, detailed: 11 }[req.length]
  return [...specific, ...GENERAL_TIPS].slice(0, limit)
}

// ---------------------------------------------------------------- generate

export function generateLocal(req: AiGenerateRequest): AiResult {
  const { task } = req
  const base = { source: 'local' as const }
  const prompt = req.prompt.trim()
  if (!prompt && task !== 'interview') return { ...base, items: [], groups: [], format: 'paragraph', note: 'Write a sentence or two about yourself first.' }

  switch (task) {
    case 'summary':
    case 'about':
    case 'objective': {
      const items = summaryVariants(task, req)
      return { ...base, items, groups: items.map(() => 0), format: 'paragraph' }
    }
    case 'project': {
      const items = projectVariants(req)
      return { ...base, items, groups: items.map(() => 0), format: 'paragraph', note: items.length ? undefined : 'Describe what you built in a sentence.' }
    }
    case 'certification': {
      const items = certificationVariants(req)
      return { ...base, items, groups: items.map(() => 0), format: 'bullets' }
    }
    case 'experience':
    case 'internship':
    case 'achievement':
    case 'leadership':
    case 'volunteer': {
      const { items, groups } = bulletsFromFacts(req)
      return { ...base, items, groups, format: 'bullets', note: items.length ? 'Fill in the [bracketed] blanks with real numbers before you use these.' : 'Describe what you did, e.g. "I built an eCommerce website."' }
    }
    case 'skills': {
      const items = skillsList(req)
      return { ...base, items, groups: items.map((_, i) => i), format: 'list' }
    }
    case 'interests':
    case 'languages': {
      const items = splitList(prompt)
      return { ...base, items, groups: items.map((_, i) => i), format: 'list' }
    }
    case 'coverLetter': {
      const items = coverLetterVariants(req)
      return { ...base, items, groups: items.map(() => 0), format: 'paragraph', note: 'Replace the [bracketed] parts with your own details.' }
    }
    case 'interview': {
      const items = interviewTips(req)
      return { ...base, items, groups: items.map((_, i) => i), format: 'list' }
    }
  }
}

// ---------------------------------------------------------------- editing

const TYPOS: [RegExp, string][] = [
  [/\bteh\b/gi, 'the'], [/\brecieve\b/gi, 'receive'], [/\bseperate\b/gi, 'separate'], [/\bdefinately\b/gi, 'definitely'],
  [/\boccured\b/gi, 'occurred'], [/\bacheive\b/gi, 'achieve'], [/\bmanagment\b/gi, 'management'], [/\bexperiance\b/gi, 'experience'],
  [/\bresponsability\b/gi, 'responsibility'], [/\bsucessful\b/gi, 'successful'], [/\bdevelopement\b/gi, 'development'],
  [/\bdont\b/gi, "don't"], [/\bcant\b/gi, "can't"], [/\bwont\b/gi, "won't"], [/\bdidnt\b/gi, "didn't"], [/\bdoesnt\b/gi, "doesn't"],
  [/\bim\b/g, "I'm"], [/\bive\b/g, "I've"],
]

const FILLER: [RegExp, string][] = [
  [/\bin order to\b/gi, 'to'], [/\bdue to the fact that\b/gi, 'because'], [/\ba number of\b/gi, 'several'],
  [/\bis able to\b/gi, 'can'], [/\bwas able to\b/gi, ''], [/\bat this point in time\b/gi, 'now'],
  [/\b(very|really|basically|actually|quite|just|extremely)\s+/gi, ''],
]

const CASUAL: [RegExp, string][] = [
  [/\bgot\b/gi, 'obtained'], [/\bhelped\b/gi, 'supported'], [/\bstuff\b/gi, 'work'], [/\blots of\b/gi, 'many'],
  [/\ba lot of\b/gi, 'numerous'], [/\bguys\b/gi, 'team members'], [/\bpretty\s+/gi, ''], [/\bkids\b/gi, 'children'],
  [/\bbig\b/gi, 'significant'], [/\bget\b/gi, 'obtain'], [/\btry to\b/gi, 'work to'],
]

const EXPAND_CONTRACTIONS: [RegExp, string][] = [
  [/\bI'm\b/g, 'I am'], [/\bI've\b/g, 'I have'], [/\bdon't\b/gi, 'do not'], [/\bcan't\b/gi, 'cannot'], [/\bwon't\b/gi, 'will not'],
  [/\bdidn't\b/gi, 'did not'], [/\bdoesn't\b/gi, 'does not'], [/\bit's\b/gi, 'it is'],
]

const LINE_PREFIX = /^(\s*(?:[-•*]|\d+[.)])\s+)?/

function mapLines(text: string, fn: (line: string) => string): string {
  return text.split('\n').map((raw) => {
    const prefix = raw.match(LINE_PREFIX)?.[0] ?? ''
    const body = raw.slice(prefix.length)
    return body.trim() ? prefix + fn(body) : raw
  }).join('\n')
}

function applyAll(text: string, rules: [RegExp, string][]): string {
  return rules.reduce((acc, [re, to]) => acc.replace(re, to), text)
}

function fixGrammarLine(line: string): string {
  let t = line.replace(/\s+/g, ' ').trim()
  t = applyAll(t, TYPOS)
  t = t.replace(/\bi\b/g, 'I').replace(/\b(\w+)\s+\1\b/gi, '$1')
  t = t.replace(/\s+([,.;:!?])/g, '$1').replace(/([,;:])(?=[A-Za-z])/g, '$1 ').replace(/(?<=[a-z])\.(?=[A-Z])/g, '. ')
  t = t.replace(/(^|[.!?]\s+)([a-z])/g, (_, a: string, b: string) => a + b.toUpperCase())
  if (t && !/[.!?:)]$/.test(t)) t += '.'
  return t
}

function strengthenLine(line: string): string {
  let t = applyWeakOpener(line.trim().replace(/^I\s+/i, ''))
  const first = t.split(/\s+/)[0].toLowerCase()
  if (PAST[first]) t = `${PAST[first]} ${t.split(/\s+/).slice(1).join(' ')}`
  return cap(t)
}

function shortenLine(line: string): string {
  let t = applyAll(line, FILLER).replace(/\s+/g, ' ').trim()
  const words = t.split(' ')
  if (words.length > 26) {
    const clipped = words.slice(0, 26).join(' ')
    const cut = Math.max(clipped.lastIndexOf(','), clipped.lastIndexOf(' and '), clipped.lastIndexOf(';'))
    t = cut > clipped.length * 0.5 ? clipped.slice(0, cut) : clipped
  }
  return cap(stripEnd(t)) + '.'
}

function expandLine(line: string): string {
  let t = stripEnd(line)
  if (!/\b(using|with|via|through|leveraging)\b/i.test(t) && detectSkills(t).length === 0) t += ' using [add tools or methods]'
  if (!METRIC_PATTERN.test(t)) t += ', resulting in [add measurable outcome]'
  return `${cap(t)}.`
}

function atsLine(line: string): string {
  let t = line
    .replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, '-')
    .replace(/[^\x20-\x7E]/g, '').replace(/&/g, 'and')
  t = t.replace(/\bI\s+(?=[a-z])/g, '').replace(/\b(?:my|My)\s+/g, '')
  return fixGrammarLine(strengthenLine(t))
}

export function editLocal(text: string, action: AiEditAction, tone: AiTone): string {
  if (!text.trim()) return text
  switch (action) {
    case 'grammar':
      return mapLines(text, fixGrammarLine)
    case 'professional':
      return mapLines(text, (l) => fixGrammarLine(applyAll(applyAll(l, CASUAL), EXPAND_CONTRACTIONS)))
    case 'improve':
      return mapLines(text, (l) => fixGrammarLine(applyAll(strengthenLine(l), FILLER)))
    case 'shorten': {
      const multi = text.split('\n').length === 1 && (text.match(/[.!?]\s/g)?.length ?? 0) >= 2
      if (multi) {
        const sentences = text.split(/(?<=[.!?])\s+/)
        return sentences.slice(0, Math.max(1, Math.ceil(sentences.length * 0.6))).map(shortenLine).join(' ')
      }
      return mapLines(text, shortenLine)
    }
    case 'expand': {
      const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean)
      if (text.split('\n').length === 1 && (sentences.length >= 2 || text.split(' ').length > 28)) {
        return `${text.trim()} [Add one sentence on your impact or what you are looking for next.]`
      }
      return mapLines(text, expandLine)
    }
    case 'ats':
      return mapLines(text, atsLine)
    case 'rewrite': {
      const swapped = mapLines(text, (l) => {
        let t = strengthenLine(l)
        const verb = t.split(/\s+/)[0]
        const swap = TONE_VERB[tone]?.[verb]
        if (swap) t = `${swap} ${t.split(/\s+/).slice(1).join(' ')}`
        return applyAll(applyAll(t, FILLER), CASUAL)
      })
      return tone === 'concise' ? mapLines(swapped, shortenLine) : mapLines(swapped, fixGrammarLine)
    }
  }
}
