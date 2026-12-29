import type { ReactNode } from 'react'

type MarqueeProps = {
  children: ReactNode
  className?: string
  duration?: number
}

export function Marquee({ children, className, duration = 28 }: MarqueeProps) {
  return (
    <div className={`marquee ${className ?? ''}`.trim()}>
      <div className="marquee-track" style={{ animationDuration: `${duration}s` }}>
        <div className="marquee-group">{children}</div>
        <div className="marquee-group" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  )
}
