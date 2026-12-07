import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Landing from '@/pages/Landing'
import Dashboard from '@/pages/Dashboard'
import Builder from '@/pages/Builder'
import AtsDashboard from '@/pages/AtsDashboard'
import Templates from '@/pages/Templates'
import NotFound from '@/pages/NotFound'
import PageTransition from '@/components/ui/PageTransition'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PageTransition><Landing /></PageTransition>} />
      <Route path="/dashboard" element={<PageTransition><Dashboard /></PageTransition>} />
      <Route path="/templates" element={<PageTransition><Templates /></PageTransition>} />
      <Route path="/builder/:resumeId" element={<PageTransition><Builder /></PageTransition>} />
      <Route path="/builder/:resumeId/ats" element={<PageTransition><AtsDashboard /></PageTransition>} />
      <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
    </Routes>
  )
}
