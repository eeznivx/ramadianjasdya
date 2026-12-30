import { useMemo, useState } from 'react'
import {
  contributionCuts,
  contributionLevel,
  weeksFromDays,
  type GithubPublic,
} from '../lib/githubPublic'
import { siteConfig } from '../data/siteConfig'

const LEVELS = ['is-0', 'is-1', 'is-2', 'is-3', 'is-4']

function formatDay(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export function GithubChart({ data }: { data: GithubPublic | null }) {
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(null)
  const weeks = useMemo(() => (data ? weeksFromDays(data.days) : []), [data])
  const cuts = useMemo(() => (data ? contributionCuts(data.days) : [0, 0, 0]), [data])

  if (!data || weeks.length === 0) return null

  const width = weeks.length * 13 - 3

  return (
    <section className="github-chart" aria-labelledby="github-chart-title">
      <h2 id="github-chart-title">GitHub</h2>
      <div
        className="github-chart-scroll"
        onMouseLeave={() => setTip(null)}
      >
        <svg
          viewBox={`0 0 ${width} 88`}
          role="img"
          aria-label={`${data.lastYear.toLocaleString('en-US')} GitHub contributions in the last year`}
        >
          {weeks.map((week, weekIndex) =>
            week.map((day, dayIndex) => {
              if (!day) return null
              const level = typeof day.level === 'number' ? day.level : contributionLevel(day.count, cuts)
              const label = `${day.count} contribution${day.count === 1 ? '' : 's'} · ${formatDay(day.date)}`
              return (
                <rect
                  key={day.date}
                  className={LEVELS[level]}
                  x={weekIndex * 13}
                  y={dayIndex * 13}
                  width="10"
                  height="10"
                  rx="2"
                  onMouseEnter={(event) => {
                    const box = event.currentTarget.getBoundingClientRect()
                    const x = Math.min(window.innerWidth - 120, Math.max(120, box.left + box.width / 2))
                    setTip({ text: label, x, y: box.top })
                  }}
                />
              )
            }),
          )}
        </svg>
      </div>
      <p className="github-chart-meta">
        <span>{data.lastYear.toLocaleString('en-US')} contributions</span>
        <a href={siteConfig.githubHref} target="_blank" rel="noopener noreferrer">
          Personal work
        </a>
      </p>
      {tip ? (
        <div className="github-chart-tip" style={{ left: tip.x, top: tip.y }} role="tooltip">
          {tip.text}
        </div>
      ) : null}
    </section>
  )
}
