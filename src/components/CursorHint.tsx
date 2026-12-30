import { useEffect, useRef } from 'react'

export function CursorHint() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const node = ref.current
    if (!node || window.matchMedia('(pointer: coarse)').matches) return

    let dragging = false

    const hide = () => {
      node.hidden = true
    }

    const show = (text: string, x: number, y: number) => {
      node.hidden = false
      node.textContent = text
      node.style.left = `${x}px`
      node.style.top = `${y}px`
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') {
        hide()
        return
      }
      const target = event.target
      if (!(target instanceof Element)) {
        hide()
        return
      }
      if (dragging) {
        show('Stick me anywhere', event.clientX, event.clientY)
        return
      }
      if (target.closest('.st-at')) {
        show('Peel me', event.clientX, event.clientY)
        return
      }
      if (target.closest('.about-morph-word')) {
        show('Try another', event.clientX, event.clientY)
        return
      }
      hide()
    }

    const onDown = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || event.button !== 0) return
      if (event.target instanceof Element && event.target.closest('.st-at')) dragging = true
    }

    const onUp = (event: PointerEvent) => {
      dragging = false
      const target = document.elementFromPoint(event.clientX, event.clientY)
      if (target?.closest('.st-at')) show('Peel me', event.clientX, event.clientY)
      else hide()
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    window.addEventListener('blur', hide)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      window.removeEventListener('blur', hide)
    }
  }, [])

  return <div ref={ref} className="cursor-hint" hidden />
}
