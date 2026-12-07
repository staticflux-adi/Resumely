import React from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { Resume } from '@/types/resume'
import TemplateRenderer from '@/templates/TemplateRenderer'
import { exportElementToPDF } from '@/utils/pdfExport'

/** Renders a resume off-screen at A4 width and saves it as a PDF. */
export async function downloadResumePdf(resume: Resume): Promise<void> {
  const host = document.createElement('div')
  host.style.cssText = 'position:fixed;left:-10000px;top:0;width:794px;background:#fff;'
  document.body.appendChild(host)
  const root = createRoot(host)
  try {
    flushSync(() => root.render(React.createElement(TemplateRenderer, { resume })))
    if (document.fonts?.ready) await document.fonts.ready
    await new Promise((resolve) => setTimeout(resolve, 80))
    await exportElementToPDF(host, `${resume.name}.pdf`, 'a4')
  } finally {
    root.unmount()
    host.remove()
  }
}
