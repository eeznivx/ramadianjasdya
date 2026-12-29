import { useEffect, useRef } from 'react'
import { SIGNATURE_PATHS, SIGNATURE_VIEWBOX } from './signaturePaths'

export function Signature() {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return

    const paths = Array.from(svg.querySelectorAll('path'))
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduceMotion) {
      for (const path of paths) {
        path.style.strokeDasharray = 'none'
        path.style.strokeDashoffset = '0'
        path.style.fillOpacity = '1'
      }
      return
    }

    const animations: Animation[] = []
    let delay = 0

    for (const path of paths) {
      const length = path.getTotalLength()
      const duration = Math.min(900, Math.max(280, length * 0.55))
      path.style.strokeDasharray = `${length}`
      path.style.strokeDashoffset = `${length}`
      path.style.fillOpacity = '0'

      animations.push(
        path.animate(
          [
            { strokeDashoffset: length, fillOpacity: 0 },
            { strokeDashoffset: 0, fillOpacity: 0, offset: 0.78 },
            { strokeDashoffset: 0, fillOpacity: 1 },
          ],
          {
            duration,
            delay,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'forwards',
          },
        ),
      )
      delay += duration * 0.62
    }

    return () => {
      for (const animation of animations) animation.cancel()
    }
  }, [])

  return (
    <svg
      ref={svgRef}
      className="signature"
      viewBox={SIGNATURE_VIEWBOX}
      role="img"
      aria-label="Ramadian"
    >
      {SIGNATURE_PATHS.map((d) => (
        <path key={d.slice(0, 24)} d={d} />
      ))}
    </svg>
  )
}
