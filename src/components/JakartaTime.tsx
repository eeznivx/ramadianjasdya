import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { siteConfig } from '../data/siteConfig'

const TIME_ZONE = siteConfig.timezoneLabel

type JakartaParts = {
  hour: number
  minute: number
  second: number
  clock: string
  live: string
  date: string
  iso: string
  status: string
}

function zoneOffsetMinutes(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)

  const read = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? '0')

  const asUtc = Date.UTC(
    read('year'),
    read('month') - 1,
    read('day'),
    read('hour'),
    read('minute'),
    read('second'),
  )

  return Math.round((asUtc - date.getTime()) / 60000)
}

function relativeOffsetLabel(date: Date, timeZone = TIME_ZONE) {
  const visitorZone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const diff = zoneOffsetMinutes(date, timeZone) - zoneOffsetMinutes(date, visitorZone)
  if (diff === 0) return 'Same time as you'

  const abs = Math.abs(diff)
  const hours = Math.floor(abs / 60)
  const minutes = abs % 60
  const amount = [hours ? `${hours}h` : '', minutes ? `${minutes}m` : ''].filter(Boolean).join(' ')
  return `${amount} ${diff > 0 ? 'ahead of' : 'behind'} you`
}

function jakartaParts(date: Date): JakartaParts {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)

  const read = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? '0')

  const hour = read('hour') % 24
  const minute = read('minute')
  const second = read('second')
  const clock = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
  const live = new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date)
  const dateLabel = new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE,
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date)

  return {
    hour,
    minute,
    second,
    clock,
    live,
    date: dateLabel,
    iso: `${clock}:${String(second).padStart(2, '0')}`,
    status: jakartaStatus(hour),
  }
}

function jakartaStatus(hour: number) {
  if (hour >= 22 || hour < 6) return "This is my time. I'm probably sleeping."
  if (hour < 9) return "This is my time. I'm probably starting the day."
  if (hour < 18) return "This is my time. I'm probably working."
  return "This is my time. I'm probably winding down."
}

function clockSky(hour: number, minute: number) {
  const t = hour + minute / 60
  if (t < 5.5 || t >= 18.5) {
    return {
      background: 'linear-gradient(rgb(9, 11, 27), rgb(28, 24, 51))',
      color: 'rgb(251, 251, 255)',
    }
  }
  if (t < 7) {
    return {
      background: 'linear-gradient(rgb(90, 78, 120), rgb(232, 168, 132))',
      color: 'rgb(28, 24, 36)',
    }
  }
  if (t < 17) {
    return {
      background: 'linear-gradient(rgb(92, 156, 214), rgb(196, 220, 240))',
      color: 'rgb(17, 24, 40)',
    }
  }
  return {
    background: 'linear-gradient(rgb(74, 92, 150), rgb(232, 160, 140))',
    color: 'rgb(28, 24, 36)',
  }
}

function ClockFace({ parts }: { parts: JakartaParts }) {
  const hourValue = parts.hour + parts.minute / 60
  const minuteValue = parts.minute + parts.second / 60
  const sky = clockSky(parts.hour, parts.minute)

  return (
    <svg
      className="jakarta-clock"
      viewBox="0 0 48 48"
      aria-hidden="true"
      style={{ background: sky.background, color: sky.color }}
    >
      {Array.from({ length: 12 }, (_, index) => (
        <path
          key={index}
          d={index % 3 ? 'M24 3v1' : 'M24 3v2.5'}
          transform={`rotate(${index * 30} 24 24)`}
          opacity={index % 3 ? 0.45 : 0.85}
        />
      ))}
      <path d="M24 24V14" strokeWidth="2.5" transform={`rotate(${hourValue * 30} 24 24)`} />
      <path d="M24 24V8" strokeWidth="1.75" transform={`rotate(${minuteValue * 6} 24 24)`} />
      <path
        className="jakarta-clock-second"
        d="M24 28V6"
        stroke="#ff534c"
        transform={`rotate(${parts.second * 6} 24 24)`}
      />
      <circle cx="24" cy="24" r="1.8" />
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
  const offset = relativeOffsetLabel(now)

  return (
    <div className="jakarta-card" id={id} role="group" aria-label="Current time in Jakarta">
      <ClockFace parts={parts} />
      <div className="jakarta-card-copy">
        <p className="jakarta-card-place">{siteConfig.location}</p>
        <p className="jakarta-card-status">{parts.status}</p>
        <p className="jakarta-card-time">
          <time dateTime={parts.iso}>{parts.live}</time>
          <span>WIB</span>
        </p>
        <p className="jakarta-card-date">{parts.date}</p>
        <p className="jakarta-card-offset">{offset}</p>
      </div>
    </div>
  )
}

type JakartaTimeProps = {
  children?: ReactNode
  onOpenChange?: (open: boolean) => void
}

export function JakartaTime({ children = siteConfig.timezoneLabel, onOpenChange }: JakartaTimeProps) {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const closeTimer = useRef(0)
  const leaveTimer = useRef(0)
  const cardId = useId()
  const [open, setOpen] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null)

  const clearClose = () => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current)
      closeTimer.current = 0
    }
  }

  const clearLeave = () => {
    if (leaveTimer.current) {
      window.clearTimeout(leaveTimer.current)
      leaveTimer.current = 0
    }
  }

  const show = () => {
    clearClose()
    clearLeave()
    setLeaving(false)
    setOpen(true)
    onOpenChange?.(true)
  }

  const finishHide = () => {
    setOpen(false)
    setLeaving(false)
    setCoords(null)
    onOpenChange?.(false)
  }

  const hide = () => {
    clearClose()
    if (!open || leaving) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      finishHide()
      return
    }
    setLeaving(true)
    clearLeave()
    leaveTimer.current = window.setTimeout(finishHide, 120)
  }

  const hideSoon = () => {
    clearClose()
    closeTimer.current = window.setTimeout(hide, 120)
  }

  useLayoutEffect(() => {
    if (!open) return

    const place = () => {
      const trigger = triggerRef.current
      const card = cardRef.current
      if (!trigger || !card) return

      const rect = trigger.getBoundingClientRect()
      const cardRect = card.getBoundingClientRect()
      const gap = 8
      const pad = 12
      const preferEnd = rect.left > window.innerWidth / 2
      let left = preferEnd
        ? rect.right - cardRect.width
        : rect.left + rect.width / 2 - cardRect.width / 2
      left = Math.min(Math.max(pad, left), window.innerWidth - cardRect.width - pad)

      const below = rect.bottom + gap
      const top = Math.min(below, window.innerHeight - cardRect.height - pad)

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

    const close = () => {
      if (closeTimer.current) {
        window.clearTimeout(closeTimer.current)
        closeTimer.current = 0
      }
      if (leaving) return
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reduceMotion) {
        setOpen(false)
        setLeaving(false)
        setCoords(null)
        onOpenChange?.(false)
        return
      }
      setLeaving(true)
      if (leaveTimer.current) window.clearTimeout(leaveTimer.current)
      leaveTimer.current = window.setTimeout(() => {
        setOpen(false)
        setLeaving(false)
        setCoords(null)
        onOpenChange?.(false)
      }, 120)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node
      if (triggerRef.current?.contains(target) || cardRef.current?.contains(target)) return
      close()
    }

    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onPointer)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onPointer)
    }
  }, [open, leaving, onOpenChange])

  useEffect(
    () => () => {
      clearClose()
      clearLeave()
    },
    [],
  )

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="jakarta-time"
        aria-expanded={open && !leaving}
        aria-controls={open ? cardId : undefined}
        aria-haspopup="dialog"
        onMouseEnter={show}
        onMouseLeave={hideSoon}
        onFocus={show}
        onBlur={(event) => {
          const next = event.relatedTarget as Node | null
          if (cardRef.current?.contains(next)) return
          hide()
        }}
        onClick={show}
      >
        {children}
      </button>
      {open
        ? createPortal(
            <div
              ref={cardRef}
              className={`jakarta-popover ${leaving ? 'is-leaving' : ''}`}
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
