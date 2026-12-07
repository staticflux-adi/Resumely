import React from 'react'
import { ResumeData, ThemeSettings } from '@/types/resume'
import { renderSectionBody, sectionHasContent, sectionLabel } from './sectionRenderers'

// Bold: heavy top rule, oversized name, company-first experience with
// right-aligned dates, and hairline rules between sections.
export default function BoldTemplate({ data, theme }: { data: ResumeData; theme: ThemeSettings }) {
  const sections = data.sectionOrder.filter((k) => sectionHasContent(k, data))
  const p = data.personal
  const fs = theme.fontSize
  const contact = [p.email, p.phone, p.address].filter(Boolean)
  const links = [p.linkedin, p.github, p.website, p.portfolio].filter(Boolean)
  const row: React.CSSProperties = { display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'baseline' }
  const muted = '#4b5563'

  const renderBody = (key: string) => {
    if (key === 'experience') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {data.experience.map((e) => (
            <div key={e.id}>
              <h3 style={{ fontSize: fs * 1.3, fontWeight: 700 }}>{e.company || e.jobTitle}</h3>
              <div style={{ ...row, fontSize: fs * 0.9, color: muted }}>
                <span>{[e.company ? e.jobTitle : '', e.location].filter(Boolean).join(' - ')}</span>
                <span>{e.startDate} - {e.current ? 'Present' : e.endDate}</span>
              </div>
              {e.description && <p style={{ fontSize: fs * 0.9, lineHeight: theme.lineHeight, marginTop: 4 }}>{e.description}</p>}
              <ul style={{ margin: '4px 0 0', paddingLeft: 22, listStyleType: 'disc', fontSize: fs * 0.9, lineHeight: theme.lineHeight }}>
                {e.bullets.filter(Boolean).map((b, i) => <li key={i}>{b}</li>)}
              </ul>
            </div>
          ))}
        </div>
      )
    }
    if (key === 'education') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {data.education.map((e) => (
            <div key={e.id}>
              <h3 style={{ fontSize: fs * 1.2, fontWeight: 700 }}>{[e.degree, e.field].filter(Boolean).join(', ')}</h3>
              <div style={{ ...row, fontSize: fs * 0.9, color: muted }}>
                <span>{[e.school, e.grade].filter(Boolean).join(' - ')}</span>
                <span>{e.startDate} - {e.endDate}</span>
              </div>
              {e.description && <p style={{ fontSize: fs * 0.88, lineHeight: theme.lineHeight, marginTop: 3 }}>{e.description}</p>}
            </div>
          ))}
        </div>
      )
    }
    if (key === 'skills') {
      const names = [...data.technicalSkills, ...data.softSkills].map((s) => s.name).filter(Boolean)
      return <p style={{ fontSize: fs * 0.92, lineHeight: theme.lineHeight }}>{names.join(', ')}</p>
    }
    return renderSectionBody(key, data, theme)
  }

  return (
    <div style={{ fontFamily: theme.fontFamily, background: '#fff', color: '#111', padding: theme.margin * 1.4 }}>
      <div style={{ height: 10, background: theme.secondaryColor, marginBottom: 22 }} />
      <h1 style={{ fontSize: fs * 2.5, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.1 }}>
        {p.firstName} {p.lastName}
      </h1>
      {p.title && <p style={{ fontSize: fs * 1.05, color: theme.primaryColor, fontWeight: 600, marginTop: 4 }}>{p.title}</p>}
      <div style={{ marginTop: 10, fontSize: fs * 0.88, lineHeight: theme.lineHeight, color: '#374151' }}>
        {contact.map((c) => <div key={c}>{c}</div>)}
        {links.length > 0 && <div>{links.join('   ·   ')}</div>}
      </div>

      <div style={{ marginTop: 22 }}>
        {sections.map((key, i) => (
          <div key={key} style={{ marginTop: i === 0 ? 0 : 20, paddingTop: i === 0 ? 0 : 18, borderTop: i === 0 ? 'none' : '1px solid #d1d5db' }}>
            <h2 style={{ fontSize: fs * 1.0, fontWeight: 700, marginBottom: 10, color: theme.secondaryColor }}>
              {sectionLabel(key, data)}
            </h2>
            {renderBody(key)}
          </div>
        ))}
      </div>
    </div>
  )
}
