import React, { useRef, useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Download, Loader2 } from 'lucide-react'
import { useResumes } from '@/context/ResumeContext'
import { useToast } from '@/components/ui/Toast'
import { useAtsAnalysis, useImprovementSuggestions } from '@/hooks/useAtsAnalysis'
import { exportElementToPDF } from '@/utils/pdfExport'
import { AiSuggestion } from '@/types/ats'

import ScoreRing from '@/components/ats/ScoreRing'
import SectionBreakdown from '@/components/ats/SectionBreakdown'
import IssuesList from '@/components/ats/IssuesList'
import RecommendationsList from '@/components/ats/RecommendationsList'
import ChecklistPanel from '@/components/ats/ChecklistPanel'
import AnalyticsPanel from '@/components/ats/AnalyticsPanel'
import KeywordAnalyzer from '@/components/ats/KeywordAnalyzer'
import JobMatchPanel from '@/components/ats/JobMatchPanel'
import StrengthsWeaknesses from '@/components/ats/StrengthsWeaknesses'
import CompatibilityBadge from '@/components/ats/CompatibilityBadge'
import AiImproverPanel from '@/components/ats/AiImproverPanel'
import AppBackground from '@/components/ui/AppBackground'

export default function AtsDashboard() {
  const { resumeId } = useParams<{ resumeId: string }>()
  const navigate = useNavigate()
  const { getResume, updateResume } = useResumes()
  const { showToast } = useToast()
  const resume = resumeId ? getResume(resumeId) : undefined

  const analysis = useAtsAnalysis(resume)
  const suggestions = useImprovementSuggestions(resume)
  const reportRef = useRef<HTMLDivElement>(null)
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    if (resumeId && !resume) {
      showToast('Resume not found', 'error')
      navigate('/dashboard')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeId, resume])

  if (!resume || !analysis) return null

  const handleAccept = (suggestion: AiSuggestion) => {
    const { target } = suggestion
    updateResume(resume.id, (r) => {
      const data = { ...r.data }
      if (target.type === 'summary') {
        data.summary = suggestion.after
      } else if (target.type === 'experienceBullet') {
        data.experience = data.experience.map((exp) =>
          exp.id === target.experienceId
            ? { ...exp, bullets: exp.bullets.map((b, i) => (i === target.bulletIndex ? suggestion.after : b)) }
            : exp,
        )
      } else if (target.type === 'projectDescription') {
        data.projects = data.projects.map((p) =>
          p.id === target.projectId ? { ...p, description: suggestion.after } : p,
        )
      }
      return { ...r, data }
    })
    showToast('Suggestion applied')
  }

  const handleExportReport = async () => {
    if (!reportRef.current) return
    setExporting(true)
    try {
      await exportElementToPDF(reportRef.current, `${resume.name} - ATS Report.pdf`, 'a4')
      showToast('ATS report exported')
    } catch (e) {
      console.error(e)
      showToast('Failed to export report', 'error')
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="relative min-h-screen">
      <AppBackground />
      <header className="glass sticky top-0 z-30 flex items-center justify-between gap-3 border-x-0 border-t-0 px-4 py-3">
        <div className="flex items-center gap-2">
          <Link to={`/builder/${resume.id}`} className="btn-ghost !p-2">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <p className="text-sm font-semibold text-slate-800 dark:text-white">{resume.name}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">ATS Analysis</p>
          </div>
        </div>
        <button className="btn-primary !py-2" onClick={handleExportReport} disabled={exporting}>
          {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          Export Report
        </button>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        <div ref={reportRef} className="space-y-6 bg-slate-50 dark:bg-slate-950">
          <div className="card flex flex-col items-center gap-6 p-8 sm:flex-row sm:items-start">
            <ScoreRing score={analysis.overallScore} rating={analysis.rating} size={150} strokeWidth={11} />
            <div className="flex-1">
              <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
                Your resume scores {analysis.overallScore}/100
              </h1>
              <p className="mt-2 max-w-lg text-sm text-slate-600 dark:text-slate-300">
                {analysis.rating === 'Excellent' && 'Excellent — this resume is in strong shape across formatting, content, and keyword coverage.'}
                {analysis.rating === 'Good' && 'Good — a few targeted fixes below would push this into excellent territory.'}
                {analysis.rating === 'Average' && 'Average — there\'s a solid foundation here, but several sections need attention.'}
                {analysis.rating === 'Needs Improvement' && 'Needs improvement — work through the high-priority issues below first.'}
              </p>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                Computed locally in your browser from what's on the resume — nothing is sent anywhere.
              </p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-1">
              <CompatibilityBadge compatibility={analysis.compatibility} />
              <ChecklistPanel items={analysis.checklist} resumeId={resume.id} />
            </div>
            <div className="space-y-6 lg:col-span-2">
              <SectionBreakdown sections={analysis.sections} />
              <StrengthsWeaknesses strengths={analysis.strengths} weaknesses={analysis.weaknesses} />
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <IssuesList issues={analysis.issues} />
            <RecommendationsList recommendations={analysis.recommendations} />
          </div>

          <AnalyticsPanel analytics={analysis.analytics} />
          <KeywordAnalyzer keywords={analysis.keywords} />
        </div>

        <div className="mt-6 space-y-6">
          <JobMatchPanel resume={resume} />
          <AiImproverPanel suggestions={suggestions} onAccept={handleAccept} />
        </div>
      </main>
    </div>
  )
}
