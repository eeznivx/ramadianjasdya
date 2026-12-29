import { Link, Navigate, useParams } from 'react-router-dom'
import { sound } from '@anaarsonist/ruido/react'
import { Footer } from '../components/Footer'
import { RollText } from '../components/RollText'
import { Workplace } from '../components/Workplace'
import { siteConfig, type CaseStudy as CaseStudyData } from '../data/siteConfig'
import { playCardHover } from '../lib/cardHover'

function CaseStudyBody({ item }: { item: CaseStudyData }) {
  return (
    <section className="case-study">
      <header className="case-heading">
        <h1>{item.title}</h1>
        {item.subtitle ? <p>{item.subtitle}</p> : null}
      </header>

      <div className="media-frame case-hero case-hero-fit">
        <img src={item.hero} alt={item.heroAlt} />
      </div>

      <div className="case-meta">
        <p className="case-summary">{item.summary}</p>
        <dl>
          <div>
            <dt>Client:</dt>
            <dd>
              <Workplace name={item.client} />
            </dd>
          </div>
          <div>
            <dt>Role:</dt>
            <dd>{item.role}</dd>
          </div>
          <div>
            <dt>Year:</dt>
            <dd>{item.year}</dd>
          </div>
        </dl>
      </div>

      {item.gallery.length ? (
        <div className="case-gallery">
          {item.gallery.map((image) => (
            <div className="media-frame" key={image.src}>
              <img src={image.src} alt={image.alt} />
            </div>
          ))}
        </div>
      ) : null}

      <div className="case-breakdown">
        <article>
          <h2>About</h2>
          <p>{item.about}</p>
        </article>
        <article>
          <h2>Goal</h2>
          <ul>
            {item.goals.map((goal) => (
              <li key={goal}>{goal}</li>
            ))}
          </ul>
        </article>
        <article>
          <h2>Results</h2>
          <ul>
            {item.results.map((result) => (
              <li key={result}>{result}</li>
            ))}
          </ul>
        </article>
      </div>

      {'responsibilities' in item && item.responsibilities ? (
        <div className="case-split">
          <article>
            <h2>Responsibilities</h2>
            <ul>
              {item.responsibilities.map((entry) => (
                <li key={entry}>{entry}</li>
              ))}
            </ul>
          </article>
          <article>
            <h2>Technologies</h2>
            <ul>
              {item.technologies.map((entry) => (
                <li key={entry}>{entry}</li>
              ))}
            </ul>
          </article>
        </div>
      ) : null}
    </section>
  )
}

export function Portfolio() {
  return (
    <main className="inner-page portfolio-index">
      <h1 className="portfolio-heading">{siteConfig.portfolio.heading}</h1>

      {siteConfig.portfolio.projects.map((project) => (
        <Link
          to={project.href}
          className="portfolio-card roll-trigger"
          key={project.id}
          {...sound('select')}
          onPointerEnter={playCardHover}
        >
          <div className="portfolio-card-media">
            <img src={project.poster} alt={project.title} />
          </div>
          <div className="portfolio-card-meta">
            <span className="portfolio-card-title">
              <RollText text={project.title} />
            </span>
            <span className="portfolio-card-kicker">
              <Workplace name={project.kicker} linked={false} />
            </span>
          </div>
        </Link>
      ))}

      <Footer />
    </main>
  )
}

export function CaseStudy() {
  const { slug } = useParams()
  const item = siteConfig.portfolio.cases.find((entry) => entry.id === slug)

  if (!item) {
    return <Navigate to="/portfolio" replace />
  }

  return (
    <main className="inner-page portfolio-page">
      <CaseStudyBody item={item} />

      <Link to="/portfolio" className="go-back" {...sound({ cue: 'tap', emphasis: 'subtle' })}>
        Go Back
      </Link>

      <Footer />
    </main>
  )
}
