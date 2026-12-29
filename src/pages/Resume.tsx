import { useEffect, useState } from 'react'
import { play } from '@anaarsonist/ruido'
import { sound } from '@anaarsonist/ruido/react'
import { Footer } from '../components/Footer'
import { siteConfig } from '../data/siteConfig'

export function Resume() {
  const [zoomed, setZoomed] = useState(false)

  useEffect(() => {
    if (!zoomed) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        play('close', { emphasis: 'subtle' })
        setZoomed(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [zoomed])

  return (
    <main className="inner-page resume-page">
      <button
        type="button"
        className={`resume-frame ${zoomed ? 'is-zoomed' : ''}`}
        onClick={() => {
          play(zoomed ? 'close' : 'open', { emphasis: 'subtle' })
          setZoomed((value) => !value)
        }}
      >
        <img src={siteConfig.assets.resume} alt={`${siteConfig.name} resume`} />
        <span className="zoom-hint">
          <span className="zoom-plus">+</span>
          Tap to zoom
        </span>
      </button>

      <a className="resume-download" href={siteConfig.assets.resumePdf} download {...sound('tap')}>
        Download resume
      </a>

      {zoomed ? (
        <div
          className="resume-modal"
          onClick={() => {
            play('close', { emphasis: 'subtle' })
            setZoomed(false)
          }}
          role="dialog"
          aria-modal="true"
        >
          <img src={siteConfig.assets.resume} alt={`${siteConfig.name} resume zoomed`} />
        </div>
      ) : null}

      <section className="certificate-section">
        <h2>Certificates</h2>
        <div className="certificate-grid">
          {siteConfig.certificates.map((certificate) => (
            <figure className="certificate-card" key={certificate.title}>
              <img src={certificate.src} alt={certificate.title} />
              <figcaption>
                <strong>{certificate.title}</strong>
                <span>{certificate.detail}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <Footer />
    </main>
  )
}
