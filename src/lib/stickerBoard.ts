import { play } from '@anaarsonist/ruido'

export type StickerPlacement = {
  x: number
  y: number
  width: number
  z: number
}

const STORAGE_KEY = 'ramadian-sticker-board-v2'
const PEEL_LIP = 0.5

type Point = { x: number; y: number }

function readPlacements(): Record<string, StickerPlacement> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Record<string, StickerPlacement>
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function writePlacement(id: string, placement: StickerPlacement) {
  const next = { ...readPlacements(), [id]: placement }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
}

function foldPolygon(nx: number, ny: number, fold: number, side: number) {
  const reach = 2000
  const ax = nx * fold
  const ay = ny * fold
  const sx = -ny * reach
  const sy = nx * reach
  const lx = nx * reach * side
  const ly = ny * reach * side
  const point = (x: number, y: number) => `calc(50% + ${x}px) calc(50% + ${y}px)`
  return `polygon(${[
    point(ax + sx, ay + sy),
    point(ax - sx, ay - sy),
    point(ax - sx + lx, ay - sy + ly),
    point(ax + sx, ay + sy + ly),
  ].join(', ')})`
}

export function bindSticker(options: {
  id: string
  root: HTMLElement
  back: HTMLElement
  rotation: number
}) {
  const { id, root, back, rotation } = options
  const face = root.querySelector<HTMLElement>('.st-in')
  const field = root.parentElement
  if (!face || !field) return () => {}

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const angle = (rotation * Math.PI) / 180
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const offset = { x: 0, y: 0 }
  let half = { x: 0, y: 0 }
  let grab = { x: 0, y: 0 }
  let drag = { x: 0, y: 0 }
  let peelDir = { x: 0, y: 1 }
  let peel = 0
  let velocity = 0
  let attached = true
  let startPeel = 0
  let lift = { x: 0, y: 0 }
  let settled = { x: 0, y: 0 }
  let settledPeel = 0
  let frame = 0
  let last = 0
  let pointer: Point | null = null
  let origin = { x: 0, y: 0 }
  let zTop = 20
  let activePointer: number | null = null
  let touchHold: { id: number; start: Touch; latest: Touch; timer: number } | null = null

  const rotate = (x: number, y: number) => ({ x: x * cos + y * sin, y: y * cos - x * sin })

  const place = () => {
    root.style.translate = `calc(-50% + ${offset.x}px) calc(-50% + ${offset.y}px)`
  }

  const restore = () => {
    const saved = readPlacements()[id]
    if (!saved || pointer || frame) return
    const scale = field.clientWidth / saved.width
    const box = face.getBoundingClientRect()
    const left = box.left - offset.x
    const top = box.top + window.scrollY - offset.y
    const maxX = document.documentElement.clientWidth - left - box.width
    offset.x = Math.max(4 - left, Math.min(saved.x * scale, maxX - 4))
    offset.y = Math.max(4 - top, saved.y * scale)
    root.style.zIndex = String(saved.z)
    zTop = Math.max(zTop, saved.z)
    place()
  }

  const clearPeel = () => {
    cancelAnimationFrame(frame)
    frame = 0
    peel = 0
    velocity = 0
    face.style.clipPath = ''
    back.replaceChildren()
    back.removeAttribute('style')
    root.classList.remove('peeling')
  }

  const paintPeel = () => {
    const local = rotate(peelDir.x, peelDir.y)
    const fold = peel / 2 - Math.abs(local.x) * half.x - Math.abs(local.y) * half.y
    face.style.clipPath = foldPolygon(local.x, local.y, fold, 1)
    back.style.clipPath = foldPolygon(local.x, local.y, fold, -1)
    back.style.transform = `matrix(${1 - 2 * local.x * local.x}, ${-2 * local.x * local.y}, ${-2 * local.x * local.y}, ${1 - 2 * local.y * local.y}, ${2 * fold * local.x}, ${2 * fold * local.y})`
    back.style.setProperty('--angle', `${Math.atan2(-local.x, local.y)}rad`)
    back.style.setProperty('--fold', `${-fold}px`)
    back.style.setProperty('--roll', `${Math.min(46, Math.max(16, peel * 0.2))}px`)
  }

  const edgeDistance = () => {
    const local = rotate(peelDir.x, peelDir.y)
    return Math.abs(local.x) * half.x + Math.abs(local.y) * half.y
  }

  const grabReach = () => {
    const local = rotate(peelDir.x, peelDir.y)
    const span = edgeDistance()
    return Math.max(0, span + grab.x * local.x + grab.y * local.y)
  }

  const tick = (now: number) => {
    const dt = Math.min(0.032, Math.max(0, (now - last) / 1000))
    last = now
    const distance = Math.hypot(drag.x, drag.y)
    const rest = Math.max(0, 1 - distance / 30)
    let reversed = false

    if (pointer && attached) {
      const aimX = drag.x + peelDir.x * 14 * rest
      const aimY = drag.y + peelDir.y * 14 * rest
      const length = Math.hypot(aimX, aimY) || 1
      const aim = { x: aimX / length, y: aimY / length }
      reversed = peelDir.x * aim.x + peelDir.y * aim.y < 0
      if (reversed) {
        if (peel < 2) {
          peelDir = aim
          reversed = false
        }
      } else {
        const ease = 1 - Math.exp(-dt * 30)
        const next = {
          x: peelDir.x + (aim.x - peelDir.x) * ease,
          y: peelDir.y + (aim.y - peelDir.y) * ease,
        }
        const nextLength = Math.hypot(next.x, next.y) || 1
        peelDir = { x: next.x / nextLength, y: next.y / nextLength }
      }
    }

    const span = edgeDistance()
    const reach = grabReach()
    const peeled = () => Math.max(0, peel - 2 * reach)
    let target = 0

    if (pointer && attached) {
      if (!reversed) target = distance + Math.min(2 * reach, distance * 1.5) + startPeel * rest
      const previous = peel
      peel += (target - peel) * (1 - Math.exp(-dt * 50))
      velocity = dt > 0 ? (peel - previous) / dt : 0
      if (!reversed && distance > 12 && (target > span * 2.1 || distance > 100)) {
        attached = false
        velocity = 0
        lift = { x: drag.x - peelDir.x * peeled(), y: drag.y - peelDir.y * peeled() }
        root.classList.add('off')
      }
    }

    if (!pointer || !attached) {
      target = pointer ? span * 1.72 : 0
      const stiffness = pointer ? 320 : 520
      const damping = pointer ? 32 : 40
      for (let step = 0; step < 4; step += 1) {
        velocity += ((target - peel) * stiffness - velocity * damping) * (dt / 4)
        peel += (dt / 4) * velocity
      }
      peel = Math.max(0, peel)
    }

    const decay = Math.exp(-dt * 28)
    const slide = { x: lift.x * (1 - decay), y: lift.y * (1 - decay) }
    lift = { x: lift.x - slide.x, y: lift.y - slide.y }

    if (pointer) {
      if (!attached) {
        settled = drag
        settledPeel = peeled() - Math.min(peeled(), Math.max(0, target - 2 * reach))
      }
      offset.x = origin.x + drag.x - peelDir.x * peeled() - lift.x
      offset.y = origin.y + drag.y - peelDir.y * peeled() - lift.y
      place()
    } else {
      offset.x += slide.x
      offset.y += slide.y
      place()
    }

    const done =
      Math.abs(target - peel) < 0.3 &&
      Math.abs(velocity) < 3 &&
      !reversed &&
      Math.hypot(lift.x, lift.y) < 0.1

    if (done && !pointer) {
      clearPeel()
      restore()
      return
    }

    paintPeel()
    frame = done ? 0 : requestAnimationFrame(tick)
  }

  const startLoop = () => {
    if (frame) return
    last = performance.now() - 16
    frame = requestAnimationFrame(tick)
  }

  const begin = (clientX: number, clientY: number) => {
    clearPeel()
    pointer = { x: clientX, y: clientY }
    origin = { ...offset }
    attached = true
    drag = { x: 0, y: 0 }
    lift = { x: 0, y: 0 }
    root.classList.add('up')
    zTop += 1
    root.style.zIndex = String(Math.min(zTop, 28))
    play('open', { emphasis: 'subtle' })
    if (reduced.matches) return

    const lip = Number.parseFloat(getComputedStyle(face.parentElement ?? face).fontSize) * PEEL_LIP
    half = { x: face.offsetWidth / 2 + lip, y: face.offsetHeight / 2 + lip }
    const box = root.getBoundingClientRect()
    grab = rotate(clientX - box.left - box.width / 2, clientY - box.top - box.height / 2)

    let dirX = -grab.x / half.x
    let dirY = -grab.y / half.y
    const dirLength = Math.hypot(dirX, dirY)
    if (dirLength < 0.2) {
      dirX = -Math.SQRT1_2
      dirY = Math.SQRT1_2
    } else {
      dirX /= dirLength
      dirY /= dirLength
    }
    const reach = Math.abs(dirX) * half.x + Math.abs(dirY) * half.y + grab.x * dirX + grab.y * dirY
    startPeel = Math.min(88, Math.max(34, reach * 2.2))
    peelDir = { x: dirX * cos - dirY * sin, y: dirX * sin + dirY * cos }
    back.replaceChildren(face.cloneNode(true))
    root.classList.add('peeling')
    startLoop()
  }

  const move = (clientX: number, clientY: number) => {
    if (!pointer) return
    const dx = clientX - pointer.x
    const dy = clientY - pointer.y
    if (reduced.matches) {
      offset.x = origin.x + dx
      offset.y = origin.y + dy
      place()
      return
    }
    drag = { x: dx, y: dy }
    startLoop()
  }

  const end = (commit: boolean) => {
    if (!pointer && !root.classList.contains('up')) return
    pointer = null
    if (back.hasChildNodes()) {
      const traveled = Math.hypot(drag.x, drag.y) > Math.min(100, (half.x + half.y) * 0.85)
      if (attached && traveled) lift = { ...drag }
      else if (!attached) {
        lift = {
          x: lift.x + drag.x - settled.x + peelDir.x * settledPeel,
          y: lift.y + drag.y - settled.y + peelDir.y * settledPeel,
        }
      }
    }
    root.classList.remove('up', 'off')
    if (back.hasChildNodes()) startLoop()
    else restore()
    if (commit) {
      writePlacement(id, {
        x: offset.x + lift.x,
        y: offset.y + lift.y,
        width: field.clientWidth || 1,
        z: Number(root.style.zIndex) || 20,
      })
      play('select', { emphasis: 'subtle' })
    }
  }

  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType === 'touch' || event.button !== 0 || activePointer !== null || touchHold) return
    root.setPointerCapture(event.pointerId)
    activePointer = event.pointerId
    begin(event.clientX, event.clientY)
  }

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerId === activePointer) move(event.clientX, event.clientY)
  }

  const onPointerUp = (event: PointerEvent) => {
    if (event.pointerId !== activePointer) return
    activePointer = null
    end(event.type === 'pointerup')
  }

  const clearTouch = (commit = false) => {
    if (!touchHold) return
    window.clearTimeout(touchHold.timer)
    window.removeEventListener('touchstart', onMultiTouch, true)
    touchHold = null
    end(commit)
  }

  const onMultiTouch = (event: TouchEvent) => {
    if (event.touches.length > 1) clearTouch()
  }

  const onTouchStart = (event: TouchEvent) => {
    if (event.touches.length !== 1 || touchHold || activePointer !== null) return
    const touch = event.changedTouches[0]
    const timer = window.setTimeout(() => {
      if (!touchHold) return
      begin(touchHold.latest.clientX, touchHold.latest.clientY)
    }, 220)
    touchHold = { id: touch.identifier, start: touch, latest: touch, timer }
    window.addEventListener('touchstart', onMultiTouch, { capture: true, passive: true })
  }

  const onTouchMove = (event: TouchEvent) => {
    if (!touchHold) return
    const touch = Array.from(event.changedTouches).find((item) => item.identifier === touchHold?.id)
    if (!touch) return
    if (!event.cancelable) {
      clearTouch()
      return
    }
    if (pointer) {
      event.preventDefault()
      move(touch.clientX, touch.clientY)
      return
    }
    const moved = Math.hypot(touch.clientX - touchHold.start.clientX, touch.clientY - touchHold.start.clientY)
    if (moved > 8) clearTouch()
    else touchHold.latest = touch
  }

  const onTouchEnd = (event: TouchEvent) => {
    if (!touchHold) return
    const touch = Array.from(event.changedTouches).find((item) => item.identifier === touchHold?.id)
    if (!touch) return
    const commit = event.type === 'touchend' && pointer !== null
    if (commit && event.cancelable) {
      event.preventDefault()
      move(touch.clientX, touch.clientY)
    }
    clearTouch(commit)
  }

  const onContextMenu = (event: Event) => {
    if (touchHold) event.preventDefault()
  }

  restore()
  const abort = new AbortController()
  const { signal } = abort
  window.addEventListener('resize', restore, { signal })
  root.addEventListener('pointerdown', onPointerDown, { signal })
  root.addEventListener('pointermove', onPointerMove, { signal })
  root.addEventListener('pointerup', onPointerUp, { signal })
  root.addEventListener('pointercancel', onPointerUp, { signal })
  root.addEventListener('lostpointercapture', onPointerUp, { signal })
  root.addEventListener('touchstart', onTouchStart, { passive: true, signal })
  root.addEventListener('touchmove', onTouchMove, { passive: false, signal })
  root.addEventListener('touchend', onTouchEnd, { passive: false, signal })
  root.addEventListener('touchcancel', onTouchEnd, { signal })
  root.addEventListener('contextmenu', onContextMenu, { signal })

  return () => {
    abort.abort()
    clearTouch()
    end(false)
    clearPeel()
  }
}
