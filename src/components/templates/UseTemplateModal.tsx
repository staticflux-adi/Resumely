import React, { useEffect, useState } from 'react'
import Modal from '@/components/ui/Modal'
import { CatalogTemplate } from '@/data/templateCatalog'

interface Props {
  template: CatalogTemplate | null
  onClose: () => void
  onConfirm: (name: string, withSample: boolean) => void
}

export default function UseTemplateModal({ template, onClose, onConfirm }: Props) {
  const [name, setName] = useState('')
  const [withSample, setWithSample] = useState(false)

  useEffect(() => {
    if (template) {
      setName(`${template.category} Resume`)
      setWithSample(false)
    }
  }, [template])

  return (
    <Modal open={!!template} onClose={onClose} title={template ? `Use "${template.name}"` : 'Use template'}>
      <div className="space-y-4">
        <div>
          <label className="label">Resume name</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
        </div>
        <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-700">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 rounded accent-brand-600"
            checked={withSample}
            onChange={(e) => setWithSample(e.target.checked)}
          />
          <span className="text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-slate-800 dark:text-white">Start with sample content</span>
            <br />
            Fills the resume with fictional example details so you can see the layout in action. Replace everything with your own before sending it anywhere.
          </span>
        </label>
        <button className="btn-primary w-full" onClick={() => onConfirm(name.trim() || 'Untitled Resume', withSample)}>
          Create Resume
        </button>
      </div>
    </Modal>
  )
}
