import { play } from '@anaarsonist/ruido'
import type { PointerEvent } from 'react'

const HOVER_GAP_MS = 180
let lastPlayed = 0

export function playCardHover(event: PointerEvent) {
  if (event.pointerType !== 'mouse') return

  const now = performance.now()
  if (now - lastPlayed < HOVER_GAP_MS) return

  lastPlayed = now
  play('select', { emphasis: 'subtle' })
}
