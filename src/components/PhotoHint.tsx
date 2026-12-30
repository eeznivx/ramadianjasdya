import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { play } from '@anaarsonist/ruido'
import { formatAge } from '../lib/age'
import { playCardHover } from '../lib/cardHover'

type PhotoHintProps = {
  className: string
  label: string
  ariaLabel: string
  children: ReactNode
}

function useHintOpen() {
  const triggerRef = useRef<HTMLButtonElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const closeTimer = useRef(0)
  const leaveTimer = useRef(0)
  const openRef = useRef(false)
  const leavingRef = useRef(false)
  const hideRef = useRef(() => {})
  const [open, setOpen] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [coords, setCoords] = useState<{ top: number; left: number; above: boolean } | null>(null)
  const cardId = useId()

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

  const finishHide = () => {
    openRef.current = false
    leavingRef.current = false
    setOpen(false)
    setLeaving(false)
    setCoords(null)
  }

  const show = () => {
    clearClose()
    clearLeave()
    if (!openRef.current) {
      play('open', { emphasis: 'subtle' })
    }
    openRef.current = true
    leavingRef.current = false
    setLeaving(false)
    setOpen(true)
  }

  const hide = () => {
    clearClose()
    if (!openRef.current || leavingRef.current) return
    play('close', { emphasis: 'subtle' })
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      finishHide()
      return
    }
    leavingRef.current = true
    setLeaving(true)
    clearLeave()
    leaveTimer.current = window.setTimeout(finishHide, 120)
  }

  const hideSoon = () => {
    clearClose()
    closeTimer.current = window.setTimeout(hide, 120)
  }

  const toggle = () => {
    if (openRef.current && !leaving) hide()
    else show()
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
      let left = rect.left
      left = Math.min(Math.max(pad, left), window.innerWidth - cardRect.width - pad)

      const below = rect.bottom + gap
      const aboveTop = rect.top - gap - cardRect.height
      const fitsBelow = below + cardRect.height <= window.innerHeight - pad
      const above = !fitsBelow && aboveTop >= pad
      const top = above ? aboveTop : Math.min(below, window.innerHeight - cardRect.height - pad)

      setCoords({ top, left, above })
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
    hideRef.current = hide
  })

  useEffect(() => {
    if (!open) return

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') hideRef.current()
    }
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node
      if (triggerRef.current?.contains(target) || cardRef.current?.contains(target)) return
      hideRef.current()
    }

    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onPointer)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  useEffect(
    () => () => {
      clearClose()
      clearLeave()
    },
    [],
  )

  return {
    triggerRef,
    cardRef,
    cardId,
    open,
    leaving,
    coords,
    show,
    hide,
    hideSoon,
    toggle,
  }
}

function LiveAge() {
  const valueRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    let frame = 0

    const write = () => {
      if (valueRef.current) valueRef.current.textContent = formatAge()
    }

    const tick = () => {
      if (document.hidden) {
        frame = 0
        return
      }
      write()
      frame = window.requestAnimationFrame(tick)
    }

    const onVisibility = () => {
      if (document.hidden) {
        if (frame) window.cancelAnimationFrame(frame)
        frame = 0
        return
      }
      if (!frame) frame = window.requestAnimationFrame(tick)
    }

    write()
    frame = window.requestAnimationFrame(tick)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <span ref={valueRef} className="photo-hint-age">
      {formatAge()}
    </span>
  )
}

export function PhotoHint({ className, label, ariaLabel, children }: PhotoHintProps) {
  const hint = useHintOpen()

  return (
    <>
      <button
        ref={hint.triggerRef}
        type="button"
        className={`photo-hint ${className}`}
        aria-label={ariaLabel}
        aria-expanded={hint.open && !hint.leaving}
        aria-controls={hint.open ? hint.cardId : undefined}
        aria-haspopup="dialog"
        onPointerEnter={(event) => {
          playCardHover(event)
          if (event.pointerType === 'mouse') hint.show()
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') hint.hideSoon()
        }}
        onFocus={(event) => {
          if (!event.currentTarget.matches(':focus-visible')) return
          if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return
          play('select', { emphasis: 'subtle' })
          hint.show()
        }}
        onBlur={(event) => {
          const next = event.relatedTarget as Node | null
          if (hint.cardRef.current?.contains(next)) return
          hint.hide()
        }}
        onClick={(event) => {
          event.preventDefault()
          event.stopPropagation()
          const coarse = window.matchMedia('(hover: none), (pointer: coarse)').matches
          if (coarse) hint.toggle()
          else hint.show()
        }}
      >
        {label}
      </button>
      {hint.open
        ? createPortal(
            <div
              ref={hint.cardRef}
              className={`jakarta-popover photo-hint-popover ${hint.coords?.above ? 'is-above' : ''} ${hint.leaving ? 'is-leaving' : ''}`}
              style={
                hint.coords
                  ? { top: hint.coords.top, left: hint.coords.left }
                  : { top: 0, left: 0, visibility: 'hidden' }
              }
              onMouseEnter={hint.show}
              onMouseLeave={hint.hideSoon}
            >
              <div className="jakarta-card photo-hint-card" id={hint.cardId} role="dialog" aria-label={ariaLabel}>
                {children}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  )
}

export function AgeHintCard() {
  return (
    <p className="photo-hint-copy">
      I&apos;m <LiveAge /> years old.
    </p>
  )
}

export function PlaceHintCard() {
  return (
    <div className="photo-hint-place">
      <span className="photo-hint-pin" aria-hidden="true">
        <svg viewBox="0 0 16 16" width="16" height="16">
          <circle cx="8" cy="8" r="6.25" />
          <path d="M8 1.75v12.5M1.75 8h12.5" />
          <ellipse cx="8" cy="8" rx="2.6" ry="6.25" />
        </svg>
        <span className="photo-hint-dot" />
      </span>
      <div>
        <p className="photo-hint-place-name">Indonesia</p>
        <p className="photo-hint-coords">0.7893° S, 113.9213° E</p>
      </div>
    </div>
  )
}
