import { useState, type FormEvent } from 'react'
import { siteConfig } from '../data/siteConfig'

export function Contact() {
  const [services, setServices] = useState<string[]>([])
  const [interest, setInterest] = useState('')
  const [sent, setSent] = useState(false)

  const toggleService = (service: string) => {
    setServices((current) =>
      current.includes(service) ? current.filter((item) => item !== service) : [...current, service],
    )
  }

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSent(true)
  }

  return (
    <main className="inner-page contact-page">
      <h1 className="contact-heading">{siteConfig.contact.heading}</h1>

      <div className="contact-layout">
        <div className="contact-info">
          <div>
            <p className="footer-label">Phone</p>
            <a className="contact-value" href={siteConfig.phoneHref}>
              {siteConfig.phone}
            </a>
          </div>
          <div>
            <p className="footer-label">Email</p>
            <a className="contact-value" href={`mailto:${siteConfig.email}`}>
              {siteConfig.email}
            </a>
          </div>
          <div>
            <p className="footer-label">LinkedIn</p>
            <a className="contact-value" href={siteConfig.linkedinHref} target="_blank" rel="noreferrer">
              {siteConfig.linkedin}
            </a>
          </div>
          <div>
            <p className="footer-label">Location</p>
            <p className="contact-value">{siteConfig.location}</p>
          </div>
          <img
            className="contact-portrait"
            src={siteConfig.assets.cafePortrait}
            alt={`${siteConfig.name} seated outside a cafe`}
          />
        </div>

        <form className="contact-form" onSubmit={onSubmit}>
          <label>
            Full name
            <input name="name" type="text" placeholder="ex. John Smith" required />
          </label>
          <label>
            Email
            <input name="email" type="email" placeholder="hello@website.com" required />
          </label>

          <div className="choice-grid">
            <fieldset>
              <legend>What can I help with?</legend>
              {siteConfig.contact.services.map((service) => (
                <button
                  type="button"
                  key={service}
                  className={`choice-pill ${services.includes(service) ? 'is-on' : ''}`}
                  onClick={() => toggleService(service)}
                >
                  <span className="choice-dot" />
                  {service}
                </button>
              ))}
            </fieldset>
            <fieldset>
              <legend>How would you like to work together?</legend>
              {siteConfig.contact.interests.map((item) => (
                <button
                  type="button"
                  key={item}
                  className={`choice-pill ${interest === item ? 'is-on' : ''}`}
                  onClick={() => setInterest(item)}
                >
                  <span className="choice-dot" />
                  {item}
                </button>
              ))}
            </fieldset>
          </div>

          <label>
            Share More Details
            <textarea name="details" placeholder="About your project..." rows={5} />
          </label>

          <button className="submit-btn" type="submit">
            {sent ? 'Sent' : 'Submit'}
          </button>

          <p className="status-line">
            <span className="status-dot" />
            {siteConfig.status}
          </p>
        </form>
      </div>
    </main>
  )
}
