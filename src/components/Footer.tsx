import { sound } from '@anaarsonist/ruido/react'
import { siteConfig } from '../data/siteConfig'
import { LocationWithJakarta } from './JakartaTime'
import { RollText } from './RollText'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-col">
        <p className="footer-label">Email</p>
        <a className="footer-value text-link roll-trigger" href={`mailto:${siteConfig.email}`} {...sound({ cue: 'tap', emphasis: 'subtle' })}>
          <RollText text={siteConfig.email} />
        </a>
      </div>
      <div className="footer-col">
        <p className="footer-label">Phone</p>
        <a className="footer-value text-link roll-trigger" href={siteConfig.phoneHref} {...sound({ cue: 'tap', emphasis: 'subtle' })}>
          <RollText text={siteConfig.phone} />
        </a>
      </div>
      <div className="footer-col footer-social">
        <p className="footer-label">LinkedIn</p>
        <a className="footer-value text-link roll-trigger" href={siteConfig.linkedinHref} target="_blank" rel="noopener noreferrer" {...sound({ cue: 'tap', emphasis: 'subtle' })}>
          <RollText text={siteConfig.linkedin} />
        </a>
        <p className="footer-label footer-label-spaced">Location</p>
        <p className="footer-value">
          <LocationWithJakarta />
        </p>
      </div>
    </footer>
  )
}
