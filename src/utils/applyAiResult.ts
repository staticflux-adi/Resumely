import { CustomSection, LanguageItem, ResumeData } from '@/types/resume'
import { AiTask } from '@/services/ai'
import { uid } from '@/utils/id'

export interface ApplyOptions {
  /** Id of the experience / project entry to extend; omit or 'new' to create one. */
  targetId?: string
}

const CUSTOM_TITLES: Partial<Record<AiTask, string>> = {
  about: 'About Me',
  objective: 'Career Objective',
  certification: 'Certification Highlights',
  leadership: 'Leadership Experience',
  volunteer: 'Volunteer Experience',
}
const REPLACE_TASKS: AiTask[] = ['about', 'objective']

function upsertCustomSection(data: ResumeData, title: string, texts: string[], replace: boolean): ResumeData {
  const items = texts.map((description) => ({ id: uid('citem'), heading: '', subheading: '', description }))
  const existing = data.customSections.find((s) => s.title.toLowerCase() === title.toLowerCase())
  if (existing) {
    return {
      ...data,
      customSections: data.customSections.map((s) =>
        s.id === existing.id ? { ...s, items: replace ? items : [...s.items, ...items] } : s,
      ),
    }
  }
  const section: CustomSection = { id: uid('custom'), title, items }
  return {
    ...data,
    customSections: [...data.customSections, section],
    sectionOrder: [...data.sectionOrder, `custom:${section.id}`],
  }
}

function parseLanguage(text: string): Omit<LanguageItem, 'id'> {
  const lower = text.toLowerCase()
  const proficiency: LanguageItem['proficiency'] = /native|mother/.test(lower)
    ? 'Native'
    : /fluent|advanced|proficient/.test(lower)
      ? 'Fluent'
      : /basic|beginner|elementary/.test(lower)
        ? 'Basic'
        : 'Conversational'
  const name = text.replace(/\(.*?\)|[-:].*$/g, '').trim() || text
  return { name, proficiency }
}

/** Applies accepted AI output to the resume. Returns the updated data and a short confirmation. */
export function applyAiResult(
  data: ResumeData,
  task: AiTask,
  texts: string[],
  options: ApplyOptions = {},
): { data: ResumeData; message: string } {
  const clean = texts.map((t) => t.trim()).filter(Boolean)
  if (clean.length === 0) return { data, message: 'Nothing selected' }
  const useNew = !options.targetId || options.targetId === 'new'

  switch (task) {
    case 'summary':
      return { data: { ...data, summary: clean.join(' ') }, message: 'Summary updated' }

    case 'experience':
    case 'internship': {
      if (!useNew && data.experience.some((e) => e.id === options.targetId)) {
        return {
          data: {
            ...data,
            experience: data.experience.map((e) =>
              e.id === options.targetId ? { ...e, bullets: [...e.bullets.filter(Boolean), ...clean] } : e,
            ),
          },
          message: 'Bullets added to your experience',
        }
      }
      return {
        data: {
          ...data,
          experience: [
            ...data.experience,
            { id: uid('exp'), jobTitle: task === 'internship' ? 'Intern' : '', company: '', location: '', startDate: '', endDate: '', current: false, description: '', bullets: clean },
          ],
        },
        message: 'New experience entry created',
      }
    }

    case 'project': {
      if (!useNew && data.projects.some((p) => p.id === options.targetId)) {
        return {
          data: { ...data, projects: data.projects.map((p) => (p.id === options.targetId ? { ...p, description: clean.join(' ') } : p)) },
          message: 'Project description updated',
        }
      }
      return {
        data: { ...data, projects: [...data.projects, { id: uid('proj'), name: '', technologies: '', description: clean.join(' '), githubLink: '', liveLink: '' }] },
        message: 'New project created',
      }
    }

    case 'skills': {
      const have = new Set(data.technicalSkills.map((s) => s.name.toLowerCase()))
      const fresh = clean.filter((s) => !have.has(s.toLowerCase()))
      return {
        data: { ...data, technicalSkills: [...data.technicalSkills, ...fresh.map((name) => ({ id: uid('skill'), name, level: 3 }))] },
        message: fresh.length ? `${fresh.length} skill${fresh.length > 1 ? 's' : ''} added` : 'Those skills are already listed',
      }
    }

    case 'achievement':
      return {
        data: { ...data, achievements: [...data.achievements, ...clean.map((title) => ({ id: uid('ach'), title, description: '' }))] },
        message: 'Achievements added',
      }

    case 'interests': {
      const have = new Set(data.interests.map((i) => i.toLowerCase()))
      return { data: { ...data, interests: [...data.interests, ...clean.filter((i) => !have.has(i.toLowerCase()))] }, message: 'Interests added' }
    }

    case 'languages': {
      const have = new Set(data.languages.map((l) => l.name.toLowerCase()))
      const fresh = clean.map(parseLanguage).filter((l) => !have.has(l.name.toLowerCase()))
      return { data: { ...data, languages: [...data.languages, ...fresh.map((l) => ({ ...l, id: uid('lang') }))] }, message: 'Languages added' }
    }

    case 'about':
    case 'objective':
    case 'certification':
    case 'leadership':
    case 'volunteer': {
      const title = CUSTOM_TITLES[task] as string
      return { data: upsertCustomSection(data, title, clean, REPLACE_TASKS.includes(task)), message: `Added to "${title}"` }
    }

    default:
      return { data, message: 'Copy this content into your resume or application' }
  }
}
