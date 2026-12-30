import { useState, type PointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { sound } from '@anaarsonist/ruido/react'
import { Marquee } from '../components/Marquee'
import { MorphTitle } from '../components/MorphTitle'
import { AgeHintCard, PhotoHint, PlaceHintCard } from '../components/PhotoHint'
import { Footer } from '../components/Footer'
import { PetCat } from '../components/PetCat'
import { RollText } from '../components/RollText'
import { siteConfig } from '../data/siteConfig'
import { playCardHover } from '../lib/cardHover'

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

  function cardPointerProps(title: string) {
    return {
      onPointerEnter: (event: PointerEvent) => {
        playCardHover(event)
        if (event.pointerType === 'mouse') setHoverTitle(title)
      },
      onPointerLeave: (event: PointerEvent) => {
        if (event.pointerType === 'mouse') setHoverTitle(null)
      },
    }
  }

  return (
    <main className="home-page">
      <div className="hero-title desktop-only">
        <MorphTitle text={desktopTitle} />
      </div>
      <div className="hero-title mobile-only">
        <MorphTitle text={mobileTitle} />
      </div>

      <section className="bento">
        <Link
          to={cards.about.href}
          className="bento-card card-about roll-trigger"
          {...sound({ cue: 'tap', emphasis: 'subtle' })}
          {...cardPointerProps(cards.about.hoverTitle)}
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
          {...cardPointerProps(cards.portfolio.hoverTitle)}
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
          {...cardPointerProps(cards.contact.hoverTitle)}
        >
          <span className="card-label">
            <RollText text={cards.contact.label} />
          </span>
          <ArrowIcon />
        </Link>

        <div className="bento-card card-avatar" {...cardPointerProps(cards.avatar.hoverTitle)}>
          <a
            className="card-avatar-link"
            href={cards.avatar.href}
            target="_blank"
            rel="noopener noreferrer"
            {...sound({ cue: 'tap', emphasis: 'subtle' })}
          >
            <img src={siteConfig.assets.avatarCutout} alt={`Portrait of ${siteConfig.name}`} />
            <span className="avatar-grain" aria-hidden="true" />
            <span className="avatar-role">{siteConfig.roleHomeMobile}</span>
          </a>
          <PhotoHint
            className="avatar-birth"
            label={siteConfig.birthDate}
            ariaLabel="Birth date, show live age"
          >
            <AgeHintCard />
          </PhotoHint>
          <PhotoHint
            className="avatar-state"
            label={`STATE ${siteConfig.stateCode}`}
            ariaLabel="State IDN, show Indonesia coordinates"
          >
            <PlaceHintCard />
          </PhotoHint>
        </div>

        <div
          id="stack"
          className="bento-card card-stack"
          {...cardPointerProps(cards.stack.hoverTitle)}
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
          {...cardPointerProps(cards.resume.hoverTitle)}
        >
          <span className="card-label">
            <RollText text={cards.resume.label} />
          </span>
          <ArrowIcon />
        </Link>
      </section>

      <section className="home-footer" aria-label="Play with the cat">
        <PetCat />
        <Footer />
      </section>
    </main>
  )
}
