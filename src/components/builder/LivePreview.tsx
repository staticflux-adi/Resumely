import React, { useDeferredValue, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Minus, Plus, Maximize } from 'lucide-react'
import { Resume, TemplateId, ThemeSettings } from '@/types/resume'
import TemplateRenderer from '@/templates/TemplateRenderer'
import { TEMPLATE_META } from '@/data/templateMeta'
import { COLOR_THEMES, ColorKey, themePatch } from '@/data/colorThemes'

const PAGE_W = 794
const PAGE_H = 1123
const ZOOM_STEP = 0.1
const MIN_ZOOM = 0.3
const MAX_ZOOM = 1.5

interface Props {
  resume: Resume
  onTemplateChange: (id: TemplateId) => void
  onThemeChange: (patch: Partial<ThemeSettings>) => void
}

export default function LivePreview({ resume, onTemplateChange, onThemeChange }: Props) {
  // Defer the heavy template render so typing in the form stays responsive.
  const deferred = useDeferredValue(resume)
  const scrollRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [boxWidth, setBoxWidth] = useState(560)
  const [contentHeight, setContentHeight] = useState(PAGE_H)
  const [manualZoom, setManualZoom] = useState<number | null>(null)
  const [page, setPage] = useState(1)

  useEffect(() => {
    const scroller = scrollRef.current
    const content = contentRef.current
    if (!scroller || !content) return
    const roScroll = new ResizeObserver(() => setBoxWidth(scroller.clientWidth))
    const roContent = new ResizeObserver(() => setContentHeight(content.offsetHeight))
    roScroll.observe(scroller)
    roContent.observe(content)
    setBoxWidth(scroller.clientWidth)
    setContentHeight(content.offsetHeight)
    return () => {
      roScroll.disconnect()
      roContent.disconnect()
    }
  }, [])

  const fitZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, (boxWidth - 40) / PAGE_W))
  const zoom = manualZoom ?? fitZoom
  const height = Math.max(contentHeight, PAGE_H)
  const pages = Math.max(1, Math.ceil(height / PAGE_H))
  const pageHeightPx = PAGE_H * zoom

  const changeZoom = (delta: number) => setManualZoom(Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, +(zoom + delta).toFixed(2))))

  const onScroll = () => {
    const el = scrollRef.current
    if (!el) return
    setPage(Math.min(pages, Math.max(1, Math.floor((el.scrollTop + el.clientHeight / 3) / pageHeightPx) + 1)))
  }

  const goTo = (n: number) => {
    const target = Math.min(pages, Math.max(1, n))
    scrollRef.current?.scrollTo({ top: (target - 1) * pageHeightPx, behavior: 'smooth' })
    setPage(target)
  }

  const iconButton = 'flex h-8 w-8 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 disabled:opacity-40 dark:text-slate-300 dark:hover:bg-slate-800'

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-1">
          <button className={iconButton} onClick={() => changeZoom(-ZOOM_STEP)} aria-label="Zoom out"><Minus className="h-4 w-4" /></button>
          <span className="w-12 text-center text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">{Math.round(zoom * 100)}%</span>
          <button className={iconButton} onClick={() => changeZoom(ZOOM_STEP)} aria-label="Zoom in"><Plus className="h-4 w-4" /></button>
          <button className={iconButton} onClick={() => setManualZoom(null)} aria-label="Fit to width" title="Fit to width"><Maximize className="h-4 w-4" /></button>
        </div>

        <div className="flex items-center gap-1">
          <button className={iconButton} onClick={() => goTo(page - 1)} disabled={page <= 1} aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></button>
          <span className="text-xs font-semibold tabular-nums text-slate-600 dark:text-slate-300">Page {page} / {pages}</span>
          <button className={iconButton} onClick={() => goTo(page + 1)} disabled={page >= pages} aria-label="Next page"><ChevronRight className="h-4 w-4" /></button>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Template"
            className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            value={resume.template}
            onChange={(e) => onTemplateChange(e.target.value as TemplateId)}
          >
            {TEMPLATE_META.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
          <div className="flex items-center gap-1" role="group" aria-label="Color theme">
            {(Object.keys(COLOR_THEMES) as ColorKey[]).map((key) => {
              const active = resume.theme.primaryColor === COLOR_THEMES[key].primaryColor
              return (
                <button
                  key={key}
                  onClick={() => onThemeChange(themePatch(key))}
                  title={COLOR_THEMES[key].label}
                  aria-label={`${COLOR_THEMES[key].label} theme`}
                  aria-pressed={active}
                  className={`h-4 w-4 rounded-full ring-offset-1 transition-transform hover:scale-110 dark:ring-offset-slate-900 ${active ? 'ring-2 ring-slate-500' : 'ring-1 ring-black/10'}`}
                  style={{ background: COLOR_THEMES[key].primaryColor }}
                />
              )
            })}
          </div>
        </div>
      </div>

      <div ref={scrollRef} onScroll={onScroll} className="min-h-0 flex-1 overflow-auto bg-slate-200/70 p-5 dark:bg-slate-950">
        <div style={{ width: PAGE_W * zoom, height: height * zoom, position: 'relative', margin: '0 auto' }}>
          <div
            ref={contentRef}
            className="bg-white shadow-xl"
            style={{ width: PAGE_W, minHeight: PAGE_H, transform: `scale(${zoom})`, transformOrigin: 'top left', position: 'absolute', top: 0, left: 0 }}
          >
            <TemplateRenderer resume={deferred} />
          </div>
          {Array.from({ length: pages - 1 }, (_, i) => (
            <div key={i} className="pointer-events-none absolute left-0 right-0 border-t border-dashed border-slate-400/70" style={{ top: (i + 1) * pageHeightPx }}>
              <span className="absolute -top-2.5 right-0 rounded bg-slate-500 px-1.5 text-[10px] font-semibold text-white">Page {i + 2}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
