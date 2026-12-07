import { KeywordCategoryId } from '@/types/ats'

export const PROGRAMMING_LANGUAGES = [
  'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'C', 'Go', 'Rust',
  'Swift', 'Kotlin', 'PHP', 'Ruby', 'SQL', 'R', 'Scala', 'Dart', 'MATLAB', 'Perl',
]

export const FRAMEWORKS = [
  'React', 'Next.js', 'Angular', 'Vue', 'Svelte', 'Node.js', 'Express', 'Django',
  'Flask', 'FastAPI', 'Spring Boot', 'Ruby on Rails', 'ASP.NET', 'Laravel',
  'Tailwind CSS', 'Bootstrap',
]

export const LIBRARIES = [
  'Redux', 'React Query', 'jQuery', 'Pandas', 'NumPy', 'TensorFlow', 'PyTorch',
  'Scikit-learn', 'D3.js', 'Framer Motion', 'GraphQL', 'Jest', 'Cypress', 'Mocha',
]

export const CLOUD = [
  'AWS', 'Azure', 'Google Cloud', 'GCP', 'Firebase', 'Vercel', 'Netlify', 'Render',
  'Railway', 'Heroku', 'Docker', 'Kubernetes', 'Terraform', 'CI/CD',
]

export const DATABASES = [
  'MySQL', 'PostgreSQL', 'MongoDB', 'SQLite', 'Redis', 'DynamoDB', 'Firebase Firestore',
  'Oracle', 'Microsoft SQL Server', 'Elasticsearch',
]

export const DEVELOPER_TOOLS = [
  'Git', 'GitHub', 'GitLab', 'Docker', 'Postman', 'Jira', 'Figma', 'VS Code',
  'Webpack', 'Vite', 'npm', 'Linux', 'Bash',
]

export const SOFT_SKILLS = [
  'Leadership', 'Communication', 'Teamwork', 'Problem Solving', 'Collaboration',
  'Time Management', 'Adaptability', 'Critical Thinking', 'Mentoring', 'Ownership',
  'Stakeholder Management', 'Attention to Detail',
]

export const KEYWORD_CATEGORIES: { id: KeywordCategoryId; list: string[] }[] = [
  { id: 'Programming Languages', list: PROGRAMMING_LANGUAGES },
  { id: 'Frameworks', list: FRAMEWORKS },
  { id: 'Libraries', list: LIBRARIES },
  { id: 'Cloud', list: CLOUD },
  { id: 'Databases', list: DATABASES },
  { id: 'Developer Tools', list: DEVELOPER_TOOLS },
  { id: 'Soft Skills', list: SOFT_SKILLS },
]

export const ALL_TECHNICAL_KEYWORDS = [
  ...PROGRAMMING_LANGUAGES, ...FRAMEWORKS, ...LIBRARIES, ...CLOUD, ...DATABASES, ...DEVELOPER_TOOLS,
]

export const STRONG_ACTION_VERBS = [
  'Led', 'Built', 'Designed', 'Architected', 'Launched', 'Delivered', 'Drove', 'Improved',
  'Increased', 'Reduced', 'Optimized', 'Automated', 'Implemented', 'Developed', 'Engineered',
  'Managed', 'Scaled', 'Streamlined', 'Spearheaded', 'Mentored', 'Established', 'Owned',
  'Shipped', 'Migrated', 'Refactored', 'Accelerated', 'Negotiated', 'Coordinated',
]

// Weak / vague openers mapped to stronger but equally accurate alternatives
// ("worked on" never becomes "Built"). Only the leading phrase is ever swapped — the rest of the sentence (the actual facts) is
// left untouched so no new claims are ever invented.
export const WEAK_TO_STRONG: Record<string, string> = {
  'responsible for': 'Managed',
  'worked on': 'Contributed to',
  'helped with': 'Supported',
  'helped': 'Supported',
  'in charge of': 'Managed',
  'tasked with': 'Handled',
  'assisted with': 'Supported',
  'was involved in': 'Contributed to',
  'duties included': 'Handled',
  'did': 'Completed',
  'made': 'Created',
}

export const WEAK_VERB_PATTERN = new RegExp(
  `^(${Object.keys(WEAK_TO_STRONG).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`,
  'i',
)

export const METRIC_PATTERN = /\d+(\.\d+)?\s*(%|percent|x|k\b|hrs|hours|days|weeks|months|users|customers|\$)/i

export const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'have', 'will', 'you', 'your',
  'are', 'our', 'we', 'a', 'an', 'in', 'on', 'of', 'to', 'is', 'as', 'be', 'or', 'at',
  'by', 'it', 'their', 'they', 'who', 'which', 'must', 'should', 'can', 'able',
  'strong', 'excellent', 'preferred', 'plus', 'etc', 'years', 'year', 'experience',
])
