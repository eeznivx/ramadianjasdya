import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { DiscordPresence } from './components/DiscordPresence'
import { Header } from './components/Header'
import { useTheme } from './hooks/useTheme'
import { About } from './pages/About'
import { Contact } from './pages/Contact'
import { Home } from './pages/Home'
import { CaseStudy, Portfolio } from './pages/Portfolio'
import { Resume } from './pages/Resume'

export default function App() {
  const { theme, toggle } = useTheme()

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
