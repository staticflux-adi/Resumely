import React, { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FileText, Moon, Search, Sun, Download, Loader2, LayoutTemplate } from 'lucide-react'
import { useResumes } from '@/context/ResumeContext'
import { useAppTheme } from '@/context/ThemeContext'
import { useToast } from '@/components/ui/Toast'
import { CATALOG, CatalogTemplate, TEMPLATE_GROUPS, TemplateGroup, getCatalogResume } from '@/data/templateCatalog'
import { COLOR_THEMES, themePatch } from '@/data/colorThemes'
import TemplatePreview from '@/components/templates/TemplatePreview'
import UseTemplateModal from '@/components/templates/UseTemplateModal'
import { downloadResumePdf } from '@/utils/sampleExport'
import AppBackground from '@/components/ui/AppBackground'

type SortKey = 'featured' | 'ats' | 'name'

function atsPill(score: number): string {
  if (score >= 90) return 'bg-success-50 text-success-700 dark:bg-success-950/50 dark:text-success-500'
  if (score >= 80) return 'bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300'
  return 'bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-400'
}

export default function Templates() {
  const navigate = useNavigate()
  const { createResume, updateResume } = useResumes()
  const { darkMode, toggleDarkMode } = useAppTheme()
  const { showToast } = useToast()

  const [query, setQuery] = useState('')
  const [group, setGroup] = useState<TemplateGroup | 'All'>('All')
  const [sort, setSort] = useState<SortKey>('featured')
  const [selected, setSelected] = useState<CatalogTemplate | null>(null)
  const [downloadingId, setDownloadingId] = useState<string | null>(null)

  const templates = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = CATALOG.filter(
      (t) =>
        (group === 'All' || t.group === group) &&
        (!q || [t.name, t.category, t.bestFor, t.group].some((v) => v.toLowerCase().includes(q))),
    )
    if (sort === 'ats') return [...filtered].sort((a, b) => b.atsScore - a.atsScore)
    if (sort === 'name') return [...filtered].sort((a, b) => a.name.localeCompare(b.name))
    return filtered
  }, [query, group, sort])

  const handleDownload = async (tpl: CatalogTemplate) => {
    setDownloadingId(tpl.id)
    try {
      await downloadResumePdf(getCatalogResume(tpl))
      showToast('Sample downloaded')
    } catch (e) {
      console.error(e)
      showToast('Could not generate the sample PDF', 'error')
    } finally {
      setDownloadingId(null)
    }
  }

  const handleCreate = (name: string, withSample: boolean) => {
    if (!selected) return
    const sample = getCatalogResume(selected)
    const resume = createResume(name, selected.layout)
    updateResume(resume.id, (r) => ({
      ...r,
      theme: { ...r.theme, ...themePatch(selected.colorKey) },
      data: withSample ? JSON.parse(JSON.stringify(sample.data)) : r.data,
    }))
    setSelected(null)
    showToast('Resume created')
    navigate(`/builder/${resume.id}`)
  }

  return (
    <div className="relative min-h-screen">
      <AppBackground />
      <header className="glass sticky top-0 z-30 border-x-0 border-t-0">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
              <FileText className="h-5 w-5" />
            </div>
            <span className="font-display text-lg font-bold text-slate-900 dark:text-white">Resumely</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link to="/dashboard" className="btn-ghost">My Resumes</Link>
            <button onClick={toggleDarkMode} aria-label="Toggle dark mode" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800">
              {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="max-w-2xl">
          <p className="gradient-text text-sm font-semibold">Template library</p>
          <h1 className="section-heading mt-2 text-3xl sm:text-4xl">Resume templates for every role</h1>
          <p className="mt-3 text-slate-600 dark:text-slate-300">
            {CATALOG.length} role-specific templates, each shown with realistic sample content. Pick one, change the colors, and make it yours.
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative lg:w-80">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input className="input !pl-9" placeholder="Search roles, e.g. data, designer…" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-slate-500 dark:text-slate-400" htmlFor="tpl-sort">Sort</label>
            <select id="tpl-sort" className="input !w-auto" value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
              <option value="featured">Featured</option>
              <option value="ats">Highest ATS score</option>
              <option value="name">Name (A–Z)</option>
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {(['All', ...TEMPLATE_GROUPS] as const).map((g) => (
            <button
              key={g}
              onClick={() => setGroup(g)}
              className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                group === g
                  ? 'border-transparent bg-brand-600 text-white'
                  : 'border-slate-300 text-slate-600 hover:border-slate-400 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        <p className="mt-6 text-sm text-slate-500 dark:text-slate-400">{templates.length} template{templates.length === 1 ? '' : 's'}</p>

        {templates.length === 0 ? (
          <div className="card mt-4 flex flex-col items-center gap-2 py-20 text-center">
            <LayoutTemplate className="h-9 w-9 text-slate-300 dark:text-slate-600" />
            <p className="font-semibold text-slate-700 dark:text-slate-200">No templates match your search</p>
            <button className="btn-ghost" onClick={() => { setQuery(''); setGroup('All') }}>Clear filters</button>
          </div>
        ) : (
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {templates.map((tpl) => (
              <motion.article key={tpl.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="card flex flex-col overflow-hidden">
                <div className="relative border-b border-slate-200 bg-slate-100 p-3 dark:border-slate-800 dark:bg-slate-800/50">
                  <div className="overflow-hidden rounded shadow-card ring-1 ring-black/5">
                    <TemplatePreview resume={getCatalogResume(tpl)} />
                  </div>
                  <span className={`absolute right-5 top-5 rounded-full px-2 py-0.5 text-xs font-bold shadow-soft ${atsPill(tpl.atsScore)}`}>
                    ATS {tpl.atsScore}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">{tpl.name}</h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{tpl.category}</p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="h-3 w-3 rounded-full ring-1 ring-black/10" style={{ background: COLOR_THEMES[tpl.colorKey].primaryColor }} />
                      {tpl.colorLabel}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">Best for: </span>
                    {tpl.bestFor}
                  </p>
                  <div className="mt-auto flex gap-2 pt-4">
                    <button className="btn-secondary flex-1 !px-3 !py-2 text-sm" onClick={() => handleDownload(tpl)} disabled={downloadingId === tpl.id}>
                      {downloadingId === tpl.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                      Sample
                    </button>
                    <button className="btn-primary flex-1 !px-3 !py-2 text-sm" onClick={() => setSelected(tpl)}>
                      Use Template
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </main>

      <UseTemplateModal template={selected} onClose={() => setSelected(null)} onConfirm={handleCreate} />
    </div>
  )
}
