import { sound } from '@anaarsonist/ruido/react'
import { siteConfig } from '../data/siteConfig'

type WorkplaceProps = {
  name: string
  linked?: boolean
}

export function Workplace({ name, linked = true }: WorkplaceProps) {
  const workplace = siteConfig.workplaces[name as keyof typeof siteConfig.workplaces]

  if (!workplace) {
    return <span className="workplace-name">{name}</span>
  }

  const content = (
    <>
      <img className="workplace-logo" src={workplace.logo} alt="" />
      <span>{name}</span>
    </>
  )

  if (!linked) {
    return <span className="workplace">{content}</span>
  }

  return (
    <a
      className="workplace text-link"
      href={workplace.href}
      target="_blank"
      rel="noopener noreferrer"
      {...sound({ cue: 'tap', emphasis: 'subtle' })}
    >
      {content}
    </a>
  )
}
