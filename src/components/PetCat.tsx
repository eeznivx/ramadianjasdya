import { useEffect, useRef } from 'react'
import { startPetCat } from '../lib/petCatEngine'

export function PetCat() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const engine = startPetCat(canvas, {
      reducedMotion: motion.matches,
      dark: document.documentElement.dataset.theme === 'dark',
    })

    const syncTheme = () => {
      engine.setDark(document.documentElement.dataset.theme === 'dark')
    }
    const syncMotion = () => engine.setReduced(motion.matches)
    const themeObserver = new MutationObserver(syncTheme)
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    motion.addEventListener('change', syncMotion)

    return () => {
      themeObserver.disconnect()
      motion.removeEventListener('change', syncMotion)
      engine.destroy()
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="pet-cat"
      role="img"
      aria-label="A black cat you can pet, or pick up by the neck and drop. It lands on its feet, and it plays with the letters."
    />
  )
}
