import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { play } from '@anaarsonist/ruido'
import { sound } from '@anaarsonist/ruido/react'
import { siteConfig } from '../data/siteConfig'
import { useClock } from '../hooks/useClock'
import { useSoundPref } from '../hooks/useSoundPref'
import { RollText } from './RollText'

type HeaderProps = {
  theme: 'light' | 'dark'
  onToggleTheme: () => void
}

export function Header({ theme, onToggleTheme }: HeaderProps) {
  const location = useLocation()
  const { time, city } = useClock()
  const { on: soundOn, toggle: toggleSound } = useSoundPref()
  const [showMobileClock, setShowMobileClock] = useState(false)
  const isHome = location.pathname === '/'
  const isCaseStudy = location.pathname.startsWith('/portfolio/')

  useEffect(() => {
    const id = window.setInterval(() => setShowMobileClock((value) => !value), 2600)
    return () => window.clearInterval(id)
  }, [])

  const leftLabel = isHome ? siteConfig.nav.home : isCaseStudy ? siteConfig.nav.back : siteConfig.nav.backHome
  const leftHref = isCaseStudy ? '/portfolio' : '/'
  const role = isHome ? siteConfig.roleHome : isCaseStudy ? siteConfig.rolePortfolio : siteConfig.roleInner
  const mobileRole = isHome
    ? siteConfig.roleHomeMobile
    : isCaseStudy
      ? siteConfig.rolePortfolioMobile
      : siteConfig.roleInnerMobile

  return (
    <header className={`site-header ${isHome ? 'is-home' : ''}`}>
      <div className="header-left">
        <Link to={leftHref} className="header-link roll-trigger" {...sound({ cue: 'tap', emphasis: 'subtle' })}>
          {!isHome && (
            <span className="back-arrow" aria-hidden="true">
              ←
            </span>
          )}
          <RollText text={leftLabel} />
        </Link>
        <span className="header-role">{role}</span>
        <span className={`header-mobile-swap ${showMobileClock ? 'is-clock' : ''}`}>
          <span className="header-role">{mobileRole}</span>
          <span className="header-clock">
            <span className="clock-zone">{city}</span>
            <span className="clock-dot">•</span>
            <span>{time}</span>
          </span>
        </span>
      </div>
      <div className="header-right">
        <div className="header-clock">
          <span className="clock-zone">{siteConfig.cityLabel}</span>
          <span className="clock-dot">•</span>
          <span>{time}</span>
        </div>
        <button
          type="button"
          className={`sound-toggle ${soundOn ? 'is-on' : ''}`}
          role="switch"
          aria-checked={soundOn}
          aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}
          onClick={toggleSound}
        >
          <span className="sound-toggle-full">{soundOn ? 'Sound' : 'Muted'}</span>
          <span className="sound-toggle-short">{soundOn ? 'On' : 'Off'}</span>
        </button>
        <button
          type="button"
          className={`theme-toggle ${theme === 'dark' ? 'is-dark' : ''}`}
          onClick={() => {
            play('toggle', { pitch: theme === 'light' ? 2 : -2 })
            onToggleTheme()
          }}
          aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
        >
          <span className="theme-dot" />
        </button>
      </div>
    </header>
  )
}
