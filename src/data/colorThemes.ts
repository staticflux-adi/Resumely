import { ThemeSettings } from '@/types/resume'

export type ColorKey = 'indigo' | 'emerald' | 'rose' | 'amber' | 'teal' | 'slate' | 'violet' | 'sky' | 'crimson' | 'navy'

export interface ColorTheme {
  label: string
  primaryColor: string
  secondaryColor: string
  accentColor: string
}

export const COLOR_THEMES: Record<ColorKey, ColorTheme> = {
  indigo: { label: 'Indigo', primaryColor: '#4f46e5', secondaryColor: '#1e1b4b', accentColor: '#06b6d4' },
  emerald: { label: 'Emerald', primaryColor: '#059669', secondaryColor: '#064e3b', accentColor: '#f59e0b' },
  rose: { label: 'Rose', primaryColor: '#e11d48', secondaryColor: '#4c0519', accentColor: '#6366f1' },
  amber: { label: 'Amber', primaryColor: '#b45309', secondaryColor: '#451a03', accentColor: '#0ea5e9' },
  teal: { label: 'Teal', primaryColor: '#0d9488', secondaryColor: '#134e4a', accentColor: '#f43f5e' },
  slate: { label: 'Slate', primaryColor: '#334155', secondaryColor: '#0f172a', accentColor: '#3b82f6' },
  violet: { label: 'Violet', primaryColor: '#7c3aed', secondaryColor: '#2e1065', accentColor: '#ec4899' },
  sky: { label: 'Sky', primaryColor: '#0284c7', secondaryColor: '#0c4a6e', accentColor: '#f97316' },
  crimson: { label: 'Crimson', primaryColor: '#b91c1c', secondaryColor: '#450a0a', accentColor: '#64748b' },
  navy: { label: 'Navy', primaryColor: '#1d4ed8', secondaryColor: '#172554', accentColor: '#14b8a6' },
}

export function themePatch(key: ColorKey): Pick<ThemeSettings, 'primaryColor' | 'secondaryColor' | 'accentColor'> {
  const { primaryColor, secondaryColor, accentColor } = COLOR_THEMES[key]
  return { primaryColor, secondaryColor, accentColor }
}
