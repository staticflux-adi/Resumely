import React, { useId } from 'react'

/**
 * Labelled form field. The label is programmatically tied to its control and an
 * optional hint is announced as the control's description.
 */
export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  const id = useId()
  const hintId = `${id}-hint`
  const child =
    React.isValidElement(children) && typeof children.type === 'string' && !(children.props as { id?: string }).id
      ? React.cloneElement(children as React.ReactElement<Record<string, unknown>>, {
          id,
          ...(hint ? { 'aria-describedby': hintId } : {}),
        })
      : children

  return (
    <div>
      <label className="label" htmlFor={id}>
        {label}
      </label>
      {child}
      {hint && (
        <p id={hintId} className="hint">
          {hint}
        </p>
      )}
    </div>
  )
}

export function SectionHeader({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-7">
      <h2 className="font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">{title}</h2>
      {description && <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">{description}</p>}
    </div>
  )
}
