import { useState } from 'react'
import { Link } from 'react-router-dom'
import { sound } from '@anaarsonist/ruido/react'
import { Marquee } from '../components/Marquee'
import { JakartaTime } from '../components/JakartaTime'
import { MorphTitle } from '../components/MorphTitle'
import { RollText } from '../components/RollText'
import { Signature } from '../components/Signature'
import { siteConfig } from '../data/siteConfig'

function ArrowIcon() {
  return (
    <span className="card-arrow" aria-hidden="true">
      ↗
    </span>
  )
}

export function Home() {
  const [hoverTitle, setHoverTitle] = useState<string | null>(null)
  const desktopTitle = hoverTitle ?? siteConfig.home.desktopTitle
  const mobileTitle = hoverTitle ?? siteConfig.home.mobileTitle
  const cards = Object.fromEntries(siteConfig.home.cards.map((card) => [card.id, card]))

  return (
    <main className="home-page">
      <div className="hero-title desktop-only">
        <div className="hero-identity">
          <Signature />
          <p className="hero-full-name">{siteConfig.name}</p>
          <p className="hero-place">
            Based in <JakartaTime />, Indonesia
          </p>
        </div>
        <MorphTitle text={desktopTitle} />
      </div>
      <div className="hero-title mobile-only">
        <div className="hero-identity">
          <Signature />
          <p className="hero-full-name">{siteConfig.name}</p>
          <p className="hero-place">
            Based in <JakartaTime />, Indonesia
          </p>
        </div>
        <MorphTitle text={mobileTitle} />
      </div>

      <section className="bento">
        <Link
          to={cards.about.href}
          className="bento-card card-about roll-trigger"
          {...sound({ cue: 'tap', emphasis: 'subtle' })}
          onMouseEnter={() => setHoverTitle(cards.about.hoverTitle)}
          onMouseLeave={() => setHoverTitle(null)}
        >
          <span className="card-label">
            <RollText text={cards.about.label} />
          </span>
          <ArrowIcon />
        </Link>

        <Link
          to={cards.portfolio.href}
          className="bento-card card-portfolio roll-trigger"
          {...sound({ cue: 'tap', emphasis: 'subtle' })}
          onMouseEnter={() => setHoverTitle(cards.portfolio.hoverTitle)}
          onMouseLeave={() => setHoverTitle(null)}
        >
          <span className="card-label">
            <RollText text={cards.portfolio.label} />
          </span>
          <ArrowIcon />
        </Link>

        <Link
          to={cards.contact.href}
          className="bento-card card-contact roll-trigger"
          {...sound({ cue: 'tap', emphasis: 'subtle' })}
          onMouseEnter={() => setHoverTitle(cards.contact.hoverTitle)}
          onMouseLeave={() => setHoverTitle(null)}
        >
          <span className="card-label">
            <RollText text={cards.contact.label} />
          </span>
          <ArrowIcon />
        </Link>

        <a
          className="bento-card card-avatar"
          href={cards.avatar.href}
          target="_blank"
          rel="noopener noreferrer"
          {...sound({ cue: 'tap', emphasis: 'subtle' })}
          onMouseEnter={() => setHoverTitle(cards.avatar.hoverTitle)}
          onMouseLeave={() => setHoverTitle(null)}
        >
          <img src={siteConfig.assets.avatar} alt={`Portrait of ${siteConfig.name}`} />
        </a>

        <div
          id="stack"
          className="bento-card card-stack"
          onMouseEnter={() => setHoverTitle(cards.stack.hoverTitle)}
          onMouseLeave={() => setHoverTitle(null)}
        >
          <Marquee duration={28}>
            {siteConfig.tools.map((tool) => (
              <div className="tool-chip" key={tool.name} title={tool.name}>
                <img src={tool.src} alt={tool.name} />
              </div>
            ))}
          </Marquee>
        </div>

        <Link
          to={cards.resume.href}
          className="bento-card card-resume roll-trigger"
          {...sound({ cue: 'tap', emphasis: 'subtle' })}
          onMouseEnter={() => setHoverTitle(cards.resume.hoverTitle)}
          onMouseLeave={() => setHoverTitle(null)}
        >
          <span className="card-label">
            <RollText text={cards.resume.label} />
          </span>
          <ArrowIcon />
        </Link>
      </section>
    </main>
  )
}
