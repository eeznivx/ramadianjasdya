import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { siteConfig } from '../data/siteConfig'

const TIME_ZONE = siteConfig.timezoneLabel

type JakartaParts = {
  hour: number
  minute: number
  second: number
  label: string
  iso: string
}

function jakartaParts(date: Date): JakartaParts {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date)

  const read = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? '0')

  const hour = read('hour') % 24
  const minute = read('minute')
  const second = read('second')
  const label = new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE,
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  }).format(date)

  return {
    hour,
    minute,
    second,
    label,
    iso: `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`,
  }
}

function ClockFace({ parts }: { parts: JakartaParts }) {
  const hourAngle = ((parts.hour % 12) + parts.minute / 60) * 30
  const minuteAngle = (parts.minute + parts.second / 60) * 6
  const secondAngle = parts.second * 6

  return (
    <svg className="jakarta-clock" viewBox="0 0 48 48" aria-hidden="true">
      {Array.from({ length: 12 }, (_, index) => (
        <path
          key={index}
          d={index % 3 ? 'M24 4.5v1.4' : 'M24 4v2.4'}
          transform={`rotate(${index * 30} 24 24)`}
          opacity={index % 3 ? 0.4 : 0.85}
        />
      ))}
      <path d="M24 24V15" strokeWidth="2.4" transform={`rotate(${hourAngle} 24 24)`} />
      <path d="M24 24V10" strokeWidth="1.7" transform={`rotate(${minuteAngle} 24 24)`} />
      <path
        className="jakarta-clock-second"
        d="M24 27V8"
        strokeWidth="1.2"
        transform={`rotate(${secondAngle} 24 24)`}
      />
      <circle cx="24" cy="24" r="1.7" />
    </svg>
  )
}

function JakartaCard({ id }: { id: string }) {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const tick = () => setNow(new Date())
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [])

  const parts = jakartaParts(now)

  return (
    <div className="jakarta-card" id={id} role="group" aria-label="Current time in Jakarta">
      <ClockFace parts={parts} />
      <div className="jakarta-card-copy">
        <p className="jakarta-card-place">Jakarta, Indonesia</p>
        <p className="jakarta-card-time">
          <time dateTime={parts.iso}>{parts.label}</time>
          <span>WIB</span>
        </p>
        <p className="jakarta-card-zone">UTC+7 · Asia/Jakarta</p>
      </div>
    </div>
  )
}

type JakartaTimeProps = {
  children?: ReactNode
}

export function JakartaTime({ children = 'Jakarta' }: JakartaTimeProps) {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const closeTimer = useRef(0)
  const cardId = useId()
  const [open, setOpen] = useState(false)
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null)

  const clearClose = () => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current)
      closeTimer.current = 0
    }
  }

  const show = () => {
    clearClose()
    setOpen(true)
  }

  const hideSoon = () => {
    clearClose()
    closeTimer.current = window.setTimeout(() => setOpen(false), 120)
  }

  const hide = () => {
    clearClose()
    setOpen(false)
  }

  useLayoutEffect(() => {
    if (!open) return

    const place = () => {
      const trigger = triggerRef.current
      const card = cardRef.current
      if (!trigger || !card) return

      const rect = trigger.getBoundingClientRect()
      const cardRect = card.getBoundingClientRect()
      const gap = 10
      const pad = 12
      let left = rect.left + rect.width / 2 - cardRect.width / 2
      left = Math.min(Math.max(pad, left), window.innerWidth - cardRect.width - pad)

      const below = rect.bottom + gap
      const above = rect.top - cardRect.height - gap
      const top =
        below + cardRect.height <= window.innerHeight - pad || above < pad ? below : above

      setCoords({ top, left })
    }

    place()
    window.addEventListener('scroll', place, { passive: true })
    window.addEventListener('resize', place)
    return () => {
      window.removeEventListener('scroll', place)
      window.removeEventListener('resize', place)
    }
  }, [open])

  useEffect(() => {
    if (!open) return

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') hide()
    }
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node
      if (triggerRef.current?.contains(target) || cardRef.current?.contains(target)) return
      hide()
    }

    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onPointer)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  useEffect(() => () => clearClose(), [])

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="jakarta-time text-link"
        aria-expanded={open}
        aria-controls={open ? cardId : undefined}
        aria-haspopup="dialog"
        onMouseEnter={() => {
          if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) show()
        }}
        onMouseLeave={() => {
          if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) hideSoon()
        }}
        onFocus={show}
        onBlur={(event) => {
          const next = event.relatedTarget as Node | null
          if (cardRef.current?.contains(next)) return
          hide()
        }}
        onClick={() => {
          const hoverPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
          if (hoverPointer) {
            show()
            return
          }
          if (open) hide()
          else show()
        }}
      >
        {children}
      </button>
      {open
        ? createPortal(
            <div
              ref={cardRef}
              className="jakarta-popover"
              style={
                coords
                  ? { top: coords.top, left: coords.left }
                  : { top: 0, left: 0, visibility: 'hidden' }
              }
              onMouseEnter={show}
              onMouseLeave={hideSoon}
            >
              <JakartaCard id={cardId} />
            </div>,
            document.body,
          )
        : null}
    </>
  )
}

export function LocationWithJakarta({ text = siteConfig.location }: { text?: string }) {
  const marker = 'Jakarta'
  const index = text.indexOf(marker)
  if (index < 0) return <>{text}</>

  return (
    <>
      {text.slice(0, index)}
      <JakartaTime />
      {text.slice(index + marker.length)}
    </>
  )
}
