import { useEffect, useRef, useState } from 'react'
import { AboutMorph } from '../components/AboutMorph'
import { AboutStickers } from '../components/AboutStickers'
import { CursorHint } from '../components/CursorHint'
import { Footer } from '../components/Footer'
import { GithubChart } from '../components/GithubChart'
import { useGithubPublic } from '../hooks/useGithubPublic'
import { Marquee } from '../components/Marquee'
import { Workplace } from '../components/Workplace'
import { siteConfig } from '../data/siteConfig'

function HighlightBio({ text }: { text: string }) {
  const words = text.split(' ')
  const ref = useRef<HTMLParagraphElement>(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    const onScroll = () => {
      const rect = node.getBoundingClientRect()
      const startLine = window.innerHeight * 0.42
      const raw = (startLine - rect.top) / Math.max(rect.height * 0.9, 1)
      setProgress(Math.min(1, Math.max(0, raw)))
    }

    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const activeCount = Math.round(progress * words.length)

  return (
    <p className="about-bio" ref={ref}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`} className={index < activeCount ? 'is-lit' : ''}>
          {word}{' '}
        </span>
      ))}
    </p>
  )
}

export function About() {
  const github = useGithubPublic()

  return (
    <main className="inner-page about-page">
      <CursorHint />
      <h1 className="page-title">About</h1>
      <AboutMorph />
      <AboutStickers github={github} />
      <HighlightBio text={siteConfig.about.bio} />

      <div className="about-portrait">
        <div className="about-portrait-frame">
          <div className="about-portrait-media">
            <img src={siteConfig.assets.portrait} alt={`Portrait of ${siteConfig.name}`} />
          </div>
        </div>
      </div>

      <section className="testimonials">
        {siteConfig.about.highlights.map((item) => (
          <article className="testimonial" key={item.role}>
            <span className="quote-mark">❛❛</span>
            <p className="quote-text">{item.quote}</p>
            <p className="quote-meta">
              <strong>{item.name}</strong> <span>{item.role}</span>
            </p>
          </article>
        ))}
      </section>

      <div className="about-portrait about-portrait-secondary">
        <div className="about-portrait-frame">
          <div className="about-portrait-media">
            <img src={siteConfig.assets.forestPortrait} alt={`${siteConfig.name} walking through a forest boardwalk`} />
          </div>
        </div>
      </div>

      <section className="timeline">
        {siteConfig.about.timeline.map((item) => (
          <article className="timeline-row" key={item.years}>
            <p className="timeline-years">{item.years}</p>
            <div className="timeline-role">
              <h2>{item.title}</h2>
              <p>
                <Workplace name={item.org} />
              </p>
            </div>
            <div className="timeline-detail">
              {'kicker' in item && item.kicker ? <p className="timeline-kicker">{item.kicker}</p> : null}
              <p>{item.detail}</p>
            </div>
          </article>
        ))}
      </section>

      <section className="achievements">
        <h2>Achievements</h2>
        <ul>
          {siteConfig.about.achievements.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <GithubChart data={github} />

      <div className="skills-marquee">
        <Marquee duration={32}>
          {siteConfig.about.skills.map((skill) => (
            <span className="skill-item" key={skill}>
              {skill}
              <span className="skill-dash">—</span>
            </span>
          ))}
        </Marquee>
      </div>

      <Footer />
    </main>
  )
}
