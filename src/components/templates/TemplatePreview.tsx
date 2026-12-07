import React, { memo, useLayoutEffect, useRef, useState } from 'react'
import { Resume } from '@/types/resume'
import TemplateRenderer from '@/templates/TemplateRenderer'
import LazyMount from './LazyMount'

const PAGE_W = 794
const PAGE_H = 1123

function ScaledPage({ resume }: { resume: Resume }) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.3)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setScale(el.clientWidth / PAGE_W)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <div ref={ref} className="relative w-full overflow-hidden bg-white" style={{ aspectRatio: `${PAGE_W} / ${PAGE_H}` }}>
      <div style={{ width: PAGE_W, transform: `scale(${scale})`, transformOrigin: 'top left', pointerEvents: 'none' }}>
        <TemplateRenderer resume={resume} />
      </div>
    </div>
  )
}

/** A real, miniature render of a template with sample content — no static images. */
function TemplatePreview({ resume }: { resume: Resume }) {
  return (
    <LazyMount
      placeholder={<div className="w-full animate-pulse bg-slate-100 dark:bg-slate-800" style={{ aspectRatio: `${PAGE_W} / ${PAGE_H}` }} />}
    >
      <ScaledPage resume={resume} />
    </LazyMount>
  )
}

export default memo(TemplatePreview)
