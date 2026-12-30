import { play } from '@anaarsonist/ruido'

const TAU = Math.PI * 2
const GRAVITY = 2900
const TOUCH_GAP = 20
const LETTERS = ['M', 'e', 'e', 't', ' ', 'R', 'a', 'm', 'a']

type Mode = 'free' | 'held' | 'air'
type Pose = 'sit' | 'walk' | 'wash' | 'stretch' | 'sleep' | 'loaf' | 'look'

type Letter = {
  ch: string
  homeX: number
  homeY: number
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  spin: number
  w: number
  h: number
  held: boolean
}

type HintName = 'pick' | 'letters' | 'pet'

type EngineOptions = {
  reducedMotion: boolean
  dark: boolean
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

function createPurr() {
  let ctx: AudioContext | null = null
  let gain: GainNode | null = null
  let started = false

  const wake = () => {
    if (started) {
      void ctx?.resume()
      return
    }
    const Audio = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Audio) return
    ctx = new Audio()
    gain = ctx.createGain()
    gain.gain.value = 0
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 180
    filter.Q.value = 0.8
    const osc = ctx.createOscillator()
    osc.type = 'sawtooth'
    osc.frequency.value = 26
    const rumble = ctx.createGain()
    rumble.gain.value = 0.18
    osc.connect(rumble)
    rumble.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    osc.start()
    started = true
  }

  return {
    wake,
    set(level: number) {
      if (!gain || !ctx) return
      gain.gain.setTargetAtTime(level * level * 0.045, ctx.currentTime, 0.08)
    },
    stop() {
      gain?.gain.setTargetAtTime(0, ctx?.currentTime ?? 0, 0.05)
    },
  }
}

export function startPetCat(canvas: HTMLCanvasElement, options: EngineOptions) {
  const context = canvas.getContext('2d')
  if (!context) {
    return {
      setDark() {},
      setReduced() {},
      destroy() {},
    }
  }
  const ctx = context

  const purr = createPurr()
  let dark = options.dark
  let reduced = options.reducedMotion
  let width = 0
  let height = 0
  let dpr = 1
  let line = 0
  let scale = 1
  let raf = 0
  let last = 0
  let clock = 0
  let visible = true

  let mode: Mode = 'free'
  let pose: Pose = 'sit'
  let poseT = 0
  let nextIdea = 2.4
  let x = 0
  let dir = -1
  let walkLeft = 0
  let blink = 0
  let nextBlink = 2
  let eye = 1
  let pet = 0
  let petPath = 0
  let petSince = 0
  let petLast = -9
  let petOn = false
  let petLong = 0
  let lean = 0.5
  let dropped = false
  let touched = 0
  let hint: HintName | null = null
  let hintT = 0
  const told = { pick: false, letters: false, pet: false }
  let hintWait = 1.6

  let neckX = 0
  let neckY = 0
  let bodyX = 0
  let bodyY = 0
  let bodyVx = 0
  let bodyVy = 0
  let spin = 0
  let spinV = 0
  let heldFor = 0
  let airT = 0
  let airTime = 0.4
  let airFromX = 0
  let airFromY = 0
  let airVx = 0
  let airVy = 0
  let squash = 0

  const hand = { x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, touch: false, id: -1 }
  let pressed: { id: number; x: number; y: number } | null = null
  let holding = false
  let letterHold: Letter | null = null

  const letters: Letter[] = []
  const stars = Array.from({ length: 42 }, (_, i) => ({
    x: ((i * 97) % 100) / 100,
    y: ((i * 53) % 62) / 100,
    r: 0.6 + (i % 3) * 0.4,
    p: (i % 7) / 7,
  }))

  const catH = () => 168 * scale
  const edge = () => Math.min(width / 2, 92 * scale)

  function colors() {
    return dark
      ? { sky: '#262629', ground: '#3f3f43', ink: '#0b0b0b', eye: '#f4f4f4', word: '#f1f1f3', note: '#d2d2d7', star: '#f1f1f3' }
      : { sky: '#ffffff', ground: '#dbdbdb', ink: '#0b0b0b', eye: '#ffffff', word: '#0b0b0b', note: '#6b6b6b', star: '#ffffff' }
  }

  function resize() {
    const rect = canvas.getBoundingClientRect()
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    width = Math.max(1, Math.round(rect.width))
    height = Math.max(1, Math.round(rect.height))
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    line = height - Math.max(72, height * 0.22)
    scale = clamp(Math.min(width / 720, height / 420), 0.52, 1.05)
    layoutLetters(true)
    if (!x) x = width * 0.68
    x = clamp(x, edge(), width - edge())
  }

  function layoutLetters(reset: boolean) {
    ctx.font = `700 ${Math.round(64 * scale)}px "Open Sauce Sans", sans-serif`
    const gap = 2 * scale
    const widths = LETTERS.map((ch) => (ch === ' ' ? 22 * scale : ctx.measureText(ch).width))
    const total = widths.reduce((sum, w) => sum + w, 0) + gap * (LETTERS.length - 1)
    let cursor = (width - total) / 2
    const y = Math.max(78 * scale, line - 250 * scale)
    LETTERS.forEach((ch, i) => {
      const w = widths[i]
      const existing = letters[i]
      if (!existing || reset) {
        letters[i] = {
          ch,
          homeX: cursor + w / 2,
          homeY: y,
          x: cursor + w / 2,
          y,
          vx: 0,
          vy: 0,
          rot: 0,
          spin: 0,
          w,
          h: 64 * scale,
          held: false,
        }
      } else {
        existing.homeX = cursor + w / 2
        existing.homeY = y
        existing.w = w
        existing.h = 64 * scale
      }
      cursor += w + gap
    })
  }

  function catBox() {
    const h = catH()
    const w = 150 * scale
    return { left: x - w * 0.55, right: x + w * 0.7, top: line - h, bottom: line + 8 }
  }

  function nearCat(px: number, py: number, pad: number) {
    const box = catBox()
    return px >= box.left - pad && px <= box.right + pad && py >= box.top - pad && py <= box.bottom + pad
  }

  function letterAt(px: number, py: number, pad: number) {
    return letters.find((letter) => {
      if (letter.ch === ' ') return false
      return Math.abs(px - letter.x) < letter.w / 2 + pad && Math.abs(py - letter.y) < letter.h / 2 + pad
    }) ?? null
  }

  function localPoint(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect()
    return { x: event.clientX - rect.left, y: event.clientY - rect.top }
  }

  function setPose(next: Pose) {
    pose = next
    poseT = 0
  }

  function think() {
    if (mode !== 'free' || petOn || hint || reduced) return
    if (dark && clock - touched > 1.2) {
      if (pose !== 'sleep') setPose('sleep')
      return
    }
    if (pose === 'sleep' && !dark) setPose('sit')
    nextIdea -= 1 / 60
    if (nextIdea > 0) return
    const loose = letters.filter((letter) => letter.ch !== ' ' && Math.hypot(letter.x - letter.homeX, letter.y - letter.homeY) > 18)
    if (loose.length && Math.random() < 0.55) {
      const target = loose[0]
      dir = target.x < x ? -1 : 1
      walkLeft = Math.abs(target.x - x)
      setPose('walk')
      nextIdea = 1.2
      return
    }
    const roll = Math.random()
    if (roll < 0.34) {
      setPose('wash')
      nextIdea = 2.2
    } else if (roll < 0.55) {
      setPose('stretch')
      nextIdea = 1.8
    } else if (roll < 0.78) {
      dir = x > width / 2 ? -1 : 1
      walkLeft = 70 + Math.random() * 90
      setPose('walk')
      nextIdea = 1.6
    } else if (!dark && clock - touched > 18) {
      setPose('sleep')
      nextIdea = 6
    } else {
      setPose('look')
      nextIdea = 1.6
    }
  }

  function dueHint(): HintName | null {
    if (!told.pick) return 'pick'
    if (dropped && !told.letters) return 'letters'
    if (!told.pet && clock - hintWait > 8) return 'pet'
    return null
  }

  function grab() {
    mode = 'held'
    holding = true
    heldFor = 0
    petOn = false
    hint = null
    told.pick = true
    neckX = x
    neckY = line - catH() * 0.72
    bodyX = x
    bodyY = line - catH() * 0.38
    bodyVx = 0
    bodyVy = 0
    spin = 0
    spinV = 0
    play('tap', { emphasis: 'subtle' })
  }

  function release() {
    holding = false
    if (mode !== 'held') return
    dropped = true
    if (reduced) {
      mode = 'free'
      setPose(dark ? 'sleep' : 'sit')
      x = clamp(neckX, edge(), width - edge())
      return
    }
    mode = 'air'
    airT = 0
    airFromX = bodyX
    airFromY = bodyY
    airVx = clamp(hand.vx, -1800, 1800)
    airVy = clamp(hand.vy, -900, 1400)
    const floor = line - catH() * 0.42
    const g = GRAVITY * scale
    airTime = Math.max(0.18, (-airVy + Math.sqrt(Math.max(0, airVy * airVy + 2 * g * Math.max(20, floor - airFromY)))) / g)
    spinV = clamp(hand.vx / 420, -8, 8)
  }

  function land() {
    mode = 'free'
    x = clamp(bodyX, edge(), width - edge())
    squash = 1
    setPose('sit')
    play('tap', { emphasis: 'subtle' })
  }

  function stepLetters(dt: number) {
    const g = GRAVITY * scale * 0.72
    for (const letter of letters) {
      if (letter.ch === ' ') continue
      if (letter.held) {
        letter.vx = (hand.x - letter.x) * 18
        letter.vy = (hand.y + (hand.touch ? 28 : 0) - letter.y) * 18
        letter.x = hand.x
        letter.y = hand.y + (hand.touch ? 28 : 0)
        letter.rot += dt * 1.4
        continue
      }
      const home = Math.hypot(letter.x - letter.homeX, letter.y - letter.homeY) < 1.2 && Math.hypot(letter.vx, letter.vy) < 8
      if (home) {
        letter.x = letter.homeX
        letter.y = letter.homeY
        letter.vx = 0
        letter.vy = 0
        letter.rot *= 0.8
        continue
      }
      if (letter.y > line - letter.h * 0.35 && Math.hypot(letter.vx, letter.vy) < 30 && Math.abs(letter.x - letter.homeX) > 8) {
        letter.vx += (letter.homeX - letter.x) * 1.6 * dt
        letter.vy += (letter.homeY - letter.y) * 1.6 * dt
      }
      letter.vy += g * dt
      letter.x += letter.vx * dt
      letter.y += letter.vy * dt
      letter.rot += letter.spin * dt
      letter.spin *= 0.98
      if (letter.x < letter.w / 2) {
        letter.x = letter.w / 2
        letter.vx = Math.abs(letter.vx) * 0.24
      }
      if (letter.x > width - letter.w / 2) {
        letter.x = width - letter.w / 2
        letter.vx = -Math.abs(letter.vx) * 0.24
      }
      const floor = line - letter.h * 0.28
      if (letter.y > floor) {
        letter.y = floor
        letter.vy = -Math.abs(letter.vy) * 0.24
        letter.vx *= 0.7
        letter.spin *= 0.6
        if (Math.abs(letter.vy) < 40) letter.vy = 0
      }
      if (letter.y < letter.h / 2) {
        letter.y = letter.h / 2
        letter.vy = Math.abs(letter.vy) * 0.2
      }
    }
  }

  function stepCat(dt: number) {
    clock += dt
    poseT += dt
    squash = Math.max(0, squash - dt * 4)
    blink += dt
    if (blink > nextBlink) {
      eye = 0.08
      if (blink > nextBlink + 0.12) {
        eye = 1
        blink = 0
        nextBlink = 1.8 + Math.random() * 2.4
      }
    }

    if (mode === 'free') {
      if (pose === 'walk' && !reduced) {
        const step = 78 * scale * dt
        x += dir * step
        walkLeft -= step
        if (x < edge() || x > width - edge() || walkLeft <= 0) {
          x = clamp(x, edge(), width - edge())
          setPose('sit')
          const target = letters.find((letter) => letter.ch !== ' ' && Math.hypot(letter.x - x, letter.y - (line - 20)) < 70)
          if (target && Math.hypot(target.x - target.homeX, target.y - target.homeY) > 16) {
            target.vx += dir * 220
            target.vy -= 280
            target.spin = dir * 4
            play('select', { emphasis: 'subtle' })
          }
        }
      } else if ((pose === 'wash' || pose === 'stretch' || pose === 'look') && poseT > 1.5) {
        setPose(dark ? 'sleep' : 'sit')
      }
      think()
      if (!hint && !petOn && mode === 'free' && pose !== 'walk') {
        const next = dueHint()
        if (next && clock > 2.2) {
          hint = next
          hintT = 0
          setPose('sit')
        }
      }
      if (hint) {
        hintT += dt
        if (hintT > 4.2) {
          told[hint] = true
          hint = null
          hintWait = clock
        }
      }
    }

    if (mode === 'held') {
      heldFor += dt
      const gap = hand.touch ? TOUCH_GAP : 0
      neckX = lerp(neckX, hand.x, 1 - Math.exp(-dt * 28))
      neckY = lerp(neckY, hand.y + gap, 1 - Math.exp(-dt * 28))
      const targetY = neckY + catH() * 0.42
      bodyVy += GRAVITY * scale * dt
      bodyVx += (neckX - bodyX) * 28 * dt
      bodyVy += (targetY - bodyY) * 18 * dt
      bodyVx *= 0.86
      bodyVy *= 0.86
      bodyX += bodyVx * dt
      bodyY += bodyVy * dt
      spinV += ((neckX - bodyX) * 0.01 - spin) * 8 * dt
      spin += spinV * dt
      spinV *= 0.9
      x = bodyX
    }

    if (mode === 'air') {
      airT += dt
      const g = GRAVITY * scale
      bodyX = airFromX + airVx * airT
      bodyY = airFromY + airVy * airT + 0.5 * g * airT * airT
      const u = clamp(airT / airTime, 0, 1)
      spin = spinV * (1 - u) * (1 - u)
      x = bodyX
      if (airT >= airTime || bodyY >= line - catH() * 0.42) land()
    }

    const stroking = petOn
    pet += ((stroking ? 1 : 0) - pet) * (1 - Math.exp(-dt * (stroking ? 7 : 4)))
    if (pet < 0.01) pet = 0
    petLong = petOn ? petLong + dt : petLong
    purr.set(mode === 'free' ? pet : 0)
    if (petOn) {
      touched = clock
      if (petLong > 0.8) told.pet = true
      if (hint === 'pet') hint = null
      if (!reduced && petLong > 6 && pose !== 'loaf') setPose('loaf')
    } else if (pose === 'loaf' && pet < 0.2) {
      setPose('sit')
    }
  }

  function drawCat() {
    const palette = colors()
    const held = mode === 'held'
    const air = mode === 'air'
    const sleeping = pose === 'sleep' && mode === 'free'
    const loaf = pose === 'loaf'
    const walking = pose === 'walk'
    const stretch = pose === 'stretch'
    const bob = walking ? Math.sin(poseT * 10) * 2.4 * scale : 0
    const shiver = pet > 0.2 && !reduced ? Math.sin(clock * 23 * TAU) * 0.6 * scale * pet : 0
    const s = scale

    ctx.save()
    if (held) {
      ctx.translate(neckX, neckY)
      ctx.rotate(clamp((bodyX - neckX) / 180, -0.45, 0.45))
    } else if (air) {
      ctx.translate(bodyX, bodyY)
      ctx.rotate(spin * 0.2)
    } else {
      ctx.translate(x + shiver, line + squash * 6 * s)
      ctx.scale(dir, 1 - squash * 0.08)
    }

    ctx.fillStyle = palette.ink
    ctx.strokeStyle = palette.ink
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'

    if (held || air) {
      // Neck is the origin. The body hangs under the hand, legs dangling.
      ctx.lineWidth = 12 * s
      ctx.beginPath()
      ctx.moveTo(16 * s, 28 * s)
      ctx.quadraticCurveTo(48 * s, 46 * s, 36 * s, 78 * s)
      ctx.quadraticCurveTo(18 * s, 96 * s, 8 * s, 74 * s)
      ctx.stroke()

      ctx.lineWidth = 10 * s
      limb(-16, 52, -22, 96)
      limb(-2, 54, -4, 100)
      limb(14, 50, 18, 94)
      limb(26, 46, 30, 88)

      ctx.beginPath()
      ctx.ellipse(6 * s, 48 * s, 28 * s, 40 * s, 0.15, 0, TAU)
      ctx.fill()

      ctx.beginPath()
      ctx.ellipse(0, 16 * s, 26 * s, 22 * s, 0, 0, TAU)
      ctx.fill()
      ear(-14, 2, s)
      ear(12, 0, s)

      const open = held && heldFor < 0.7 ? 1.2 : 1
      ctx.fillStyle = palette.eye
      eyeAt(-9, 16, open, s)
      eyeAt(9, 16, open, s)
      ctx.restore()
      return
    }

    if (sleeping) {
      ctx.beginPath()
      ctx.ellipse(0, -22 * s, 46 * s, 22 * s, 0, 0, TAU)
      ctx.fill()
      ctx.beginPath()
      ctx.ellipse(-28 * s, -28 * s, 20 * s, 16 * s, -0.2, 0, TAU)
      ctx.fill()
      ear(-38, -40, s)
      ear(-20, -42, s)
      ctx.lineWidth = 10 * s
      ctx.beginPath()
      ctx.moveTo(28 * s, -18 * s)
      ctx.quadraticCurveTo(58 * s, -8 * s, 42 * s, -30 * s)
      ctx.stroke()
      ctx.restore()
      return
    }

    const headX = (pet > 0.05 ? -32 + (lean - 0.5) * 8 : -34) * s
    const headY = (stretch ? -58 : loaf ? -40 : -70) * s + bob

    ctx.lineWidth = 12 * s
    ctx.beginPath()
    ctx.moveTo(30 * s, -36 * s)
    ctx.quadraticCurveTo(64 * s, -78 * s + bob, 50 * s, -112 * s)
    ctx.quadraticCurveTo(40 * s, -132 * s, 28 * s, -114 * s)
    ctx.stroke()

    if (!loaf) {
      ctx.lineWidth = 10 * s
      const swing = walking ? Math.sin(poseT * 10) * 7 : 0
      limb(-18, -28, -20 + swing, -2)
      limb(-4, -26, -2 - swing, -2)
      limb(16, -24, 18 - swing * 0.5, -2)
      limb(30, -22, 32 + swing * 0.5, -2)
    }

    ctx.beginPath()
    ctx.ellipse(6 * s, (loaf ? -24 : stretch ? -28 : -40) * s + bob, (stretch ? 58 : 46) * s, (loaf ? 20 : 30) * s, stretch ? -0.15 : 0, 0, TAU)
    ctx.fill()

    ctx.beginPath()
    ctx.ellipse(headX, headY, 24 * s, 21 * s, 0, 0, TAU)
    ctx.fill()
    ear(headX / s - 13, headY / s - 14, s)
    ear(headX / s + 11, headY / s - 16, s)

    const eyeOpen = pet > 0.55 ? 0.15 : eye
    ctx.fillStyle = palette.eye
    eyeAt(headX / s - 8, headY / s - 1, eyeOpen, s)
    eyeAt(headX / s + 8, headY / s - 1, eyeOpen, s)
    ctx.restore()

    function limb(x1: number, y1: number, x2: number, y2: number) {
      ctx.beginPath()
      ctx.moveTo(x1 * s, y1 * s)
      ctx.lineTo(x2 * s, y2 * s)
      ctx.stroke()
    }
    function ear(ex: number, ey: number, unit: number) {
      ctx.beginPath()
      ctx.moveTo((ex - 8) * unit, (ey + 10) * unit)
      ctx.lineTo(ex * unit, (ey - 12) * unit)
      ctx.lineTo((ex + 8) * unit, (ey + 10) * unit)
      ctx.closePath()
      ctx.fill()
    }
    function eyeAt(ex: number, ey: number, open: number, unit: number) {
      ctx.beginPath()
      ctx.ellipse(ex * unit, ey * unit, 5.4 * unit, 7.6 * unit * Math.max(0.12, open), 0, 0, TAU)
      ctx.fill()
    }
  }

  function drawHint() {
    if (!hint) return
    const palette = colors()
    const text = hint === 'pick' ? 'you can pick me up' : hint === 'letters' ? 'grab a letter to play with me' : 'rub my head for purrs'
    const appear = reduced ? 1 : clamp(hintT / 0.8, 0, 1)
    ctx.save()
    ctx.globalAlpha = appear
    ctx.fillStyle = palette.note
    ctx.font = `500 ${Math.round(15 * scale)}px "Open Sauce Sans", sans-serif`
    ctx.textAlign = 'left'
    const tx = clamp(x - 20 * scale, 16, width - 210)
    const ty = line - catH() - 18 * scale
    ctx.fillText(text, tx, ty)
    ctx.beginPath()
    ctx.strokeStyle = palette.note
    ctx.lineWidth = 1.4
    ctx.moveTo(tx + 28, ty + 6)
    ctx.quadraticCurveTo(tx + 36, ty + 22, x - 8, line - catH() + 16 * scale)
    ctx.stroke()
    ctx.restore()
  }

  function paint() {
    const palette = colors()
    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = palette.sky
    ctx.fillRect(0, 0, width, height)
    if (dark) {
      ctx.fillStyle = palette.star
      for (const star of stars) {
        const twinkle = reduced ? 0.7 : 0.35 + 0.65 * Math.abs(Math.sin(clock * 1.4 + star.p * TAU))
        ctx.globalAlpha = twinkle
        ctx.beginPath()
        ctx.arc(star.x * width, star.y * line, star.r, 0, TAU)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      ctx.fillStyle = '#f1f1f3'
      ctx.beginPath()
      ctx.arc(width - 46, 42, 14, 0, TAU)
      ctx.fill()
      ctx.fillStyle = palette.sky
      ctx.beginPath()
      ctx.arc(width - 40, 38, 12, 0, TAU)
      ctx.fill()
    }
    ctx.fillStyle = palette.ground
    ctx.fillRect(0, line, width, height - line)

    ctx.fillStyle = palette.word
    ctx.font = `700 ${Math.round(64 * scale)}px "Open Sauce Sans", sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    for (const letter of letters) {
      if (letter.ch === ' ') continue
      ctx.save()
      ctx.translate(letter.x, letter.y)
      ctx.rotate(letter.rot)
      ctx.fillText(letter.ch, 0, 0)
      ctx.restore()
    }

    if (mode === 'free' && pose === 'sleep' && !reduced) {
      ctx.fillStyle = palette.note
      ctx.font = `600 ${Math.round(16 * scale)}px "Open Sauce Sans", sans-serif`
      const rise = (clock * 18) % 46
      ctx.globalAlpha = 1 - rise / 46
      ctx.fillText('z', x + 28 * scale, line - catH() * 0.45 - rise)
      ctx.globalAlpha = 1
    }

    drawCat()
    drawHint()
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame)
    if (!visible || document.hidden) return
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016)
    last = now
    stepLetters(dt)
    stepCat(dt)
    paint()
  }

  function onPointerDown(event: PointerEvent) {
    purr.wake()
    const point = localPoint(event)
    hand.x = point.x
    hand.y = point.y
    hand.touch = event.pointerType !== 'mouse'
    hand.id = event.pointerId
    const letter = letterAt(point.x, point.y, hand.touch ? 16 : 8)
    if (letter && !nearCat(point.x, point.y, 0)) {
      letter.held = true
      letterHold = letter
      told.letters = true
      hint = hint === 'letters' ? null : hint
      canvas.setPointerCapture(event.pointerId)
      canvas.style.cursor = 'grabbing'
      return
    }
    if (nearCat(point.x, point.y, hand.touch ? 22 : 10) || mode === 'air') {
      canvas.setPointerCapture(event.pointerId)
      if (mode === 'air') {
        grab()
        return
      }
      pressed = { id: event.pointerId, x: point.x, y: point.y }
      petSince = clock
      petPath = 0
      canvas.style.cursor = 'grabbing'
    }
  }

  function onPointerMove(event: PointerEvent) {
    const point = localPoint(event)
    const dt = 0.016
    hand.vx = (point.x - hand.x) / dt
    hand.vy = (point.y - hand.y) / dt
    hand.px = hand.x
    hand.py = hand.y
    hand.x = point.x
    hand.y = point.y
    hand.touch = event.pointerType !== 'mouse'

    if (letterHold) return
    if (holding) return

    if (pressed && pressed.id === event.pointerId) {
      const dx = point.x - pressed.x
      const dy = point.y - pressed.y
      const dist = Math.hypot(dx, dy)
      if (hand.touch) {
        petPath += dist
        if (dy < -28 && Math.abs(dy) > Math.abs(dx) * 1.2) {
          pressed = null
          grab()
        } else if (dist > 4) {
          petOn = true
          lean = clamp((point.x - x) / (80 * scale) + 0.5, 0, 1)
          petLast = clock
        }
      } else if (dist > 3) {
        pressed = null
        grab()
      }
      return
    }

    if (event.pointerType === 'mouse' && event.buttons === 0 && nearCat(point.x, point.y, 8)) {
      const moved = Math.hypot(point.x - hand.px, point.y - hand.py)
      if (clock - petLast > 0.55) {
        petPath = 0
        petSince = clock
      }
      petPath += moved
      petLast = clock
      lean = clamp((x - point.x) * dir / (70 * scale) + 0.5, 0, 1)
      if (!petOn && petPath > 70 * scale && clock - petSince > 0.3 && mode === 'free') petOn = true
      canvas.style.cursor = 'grab'
    } else if (event.pointerType === 'mouse' && !holding) {
      if (clock - petLast > 0.55) petOn = false
      canvas.style.cursor = letterAt(point.x, point.y, 8) ? 'grab' : ''
    }
  }

  function onPointerUp(event: PointerEvent) {
    if (letterHold) {
      letterHold.held = false
      letterHold.vy = hand.vy * 0.15
      letterHold.vx = hand.vx * 0.15
      letterHold = null
      canvas.style.cursor = ''
      return
    }
    if (holding) {
      release()
      canvas.style.cursor = ''
      return
    }
    if (pressed && pressed.id === event.pointerId) {
      pressed = null
      petOn = false
      touched = clock
      if (pose === 'sleep') setPose('look')
      else if (pose === 'sit') setPose('look')
      canvas.style.cursor = ''
    }
  }

  const observer = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting)
  })
  observer.observe(canvas)

  const onVis = () => {
    if (document.hidden) purr.stop()
  }

  resize()
  x = width * 0.7
  paint()
  last = performance.now()
  raf = requestAnimationFrame(frame)

  canvas.addEventListener('pointerdown', onPointerDown)
  canvas.addEventListener('pointermove', onPointerMove)
  canvas.addEventListener('pointerup', onPointerUp)
  canvas.addEventListener('pointercancel', onPointerUp)
  window.addEventListener('resize', resize)
  document.addEventListener('visibilitychange', onVis)

  return {
    setDark(next: boolean) {
      dark = next
      if (dark && mode === 'free') setPose('sleep')
      if (!dark && pose === 'sleep') setPose('sit')
    },
    setReduced(next: boolean) {
      reduced = next
    },
    destroy() {
      cancelAnimationFrame(raf)
      observer.disconnect()
      purr.stop()
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointercancel', onPointerUp)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVis)
    },
  }
}
