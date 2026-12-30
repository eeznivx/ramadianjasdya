import { useEffect, useRef, useState } from 'react'
import { play } from '@anaarsonist/ruido'
import { siteConfig } from '../data/siteConfig'

type MorphGroup = (typeof siteConfig.about.morph)[number]

function MorphWord({
  group,
  cycleToken,
}: {
  group: MorphGroup
  cycleToken: number
}) {
  const [clicks, setClicks] = useState(0)
  const index = (cycleToken + clicks) % group.words.length
  const word = group.words[index]
  const icon = group.icons[index]

  return (
    <button
      type="button"
      className="about-morph-word"
      aria-label={`${group.label}: ${word}`}
      onClick={() => {
        play('select', { emphasis: 'subtle' })
        setClicks((current) => current + 1)
      }}
    >
      <span className="about-morph-icon" aria-hidden="true" key={`icon-${word}`}>
        {icon ? <img src={icon} alt="" width={36} height={36} /> : <span>{word.slice(0, 1)}</span>}
      </span>
      <span className="about-morph-text" key={word}>
        {word}
      </span>
    </button>
  )
}

export function AboutMorph() {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [tokens, setTokens] = useState(() => siteConfig.about.morph.map(() => 0))

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      threshold: 0.35,
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!visible) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let cursor = 0
    const id = window.setInterval(() => {
      if (document.hidden) return
      const target = cursor % siteConfig.about.morph.length
      cursor += 1
      setTokens((current) => current.map((value, index) => (index === target ? value + 1 : value)))
    }, 6000)
    return () => window.clearInterval(id)
  }, [visible])

  return (
    <div className="about-morph" ref={ref}>
      <p className="about-morph-hello">Hi, I&apos;m Ramadian.</p>
      <h2 className="about-morph-heading">
        {siteConfig.about.morph.map((group, index) => (
          <span className="about-morph-line" key={group.label}>
            <span>{group.before} </span>
            <MorphWord group={group} cycleToken={tokens[index]} />
            <span>{group.after}</span>
          </span>
        ))}
      </h2>
    </div>
  )
}
