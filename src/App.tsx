import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useBind, useTheme as useRuidoTheme } from '@anaarsonist/ruido/react'
import { wood } from '@anaarsonist/ruido/themes'
import { DiscordPresence } from './components/DiscordPresence'
import { Header } from './components/Header'
import { useTheme } from './hooks/useTheme'
import { restoreSound } from './lib/soundSettings'
import { About } from './pages/About'
import { Contact } from './pages/Contact'
import { Home } from './pages/Home'
import { CaseStudy, Portfolio } from './pages/Portfolio'
import { Resume } from './pages/Resume'

export default function App() {
  const { theme, toggle } = useTheme()
  useBind()
  useRuidoTheme(wood)

  useEffect(() => {
    restoreSound()
  }, [])

  return (
    <BrowserRouter>
      <div className="app-shell">
        <div className="noise-overlay" aria-hidden="true" />
        <Header theme={theme} onToggleTheme={toggle} />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/portfolio/:slug" element={<CaseStudy />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/resume" element={<Resume />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <DiscordPresence />
      </div>
    </BrowserRouter>
  )
}
