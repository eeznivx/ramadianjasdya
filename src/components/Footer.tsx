import { siteConfig } from '../data/siteConfig'
import { RollText } from './RollText'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-col">
        <p className="footer-label">Email</p>
        <a className="footer-value roll-trigger" href={`mailto:${siteConfig.email}`}>
          <RollText text={siteConfig.email} />
        </a>
      </div>
      <div className="footer-col">
        <p className="footer-label">Phone</p>
        <a className="footer-value roll-trigger" href={siteConfig.phoneHref}>
          <RollText text={siteConfig.phone} />
        </a>
      </div>
      <div className="footer-col footer-social">
        <p className="footer-label">LinkedIn</p>
        <a className="footer-value roll-trigger" href={siteConfig.linkedinHref} target="_blank" rel="noreferrer">
          <RollText text={siteConfig.linkedin} />
        </a>
        <p className="footer-label footer-label-spaced">Location</p>
        <p className="footer-value">{siteConfig.location}</p>
      </div>
    </footer>
  )
}
