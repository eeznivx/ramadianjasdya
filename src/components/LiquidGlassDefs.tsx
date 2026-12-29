import { useEffect } from 'react'

export function LiquidGlassDefs() {
  useEffect(() => {
    const probe = document.createElement('div')
    probe.style.backdropFilter = 'url(#liquid-glass)'
    probe.style.setProperty('-webkit-backdrop-filter', 'url(#liquid-glass)')
    document.body.appendChild(probe)
    const applied = getComputedStyle(probe).backdropFilter.includes('liquid-glass')
    probe.remove()
    document.documentElement.classList.toggle('svg-backdrop', applied)
    return () => document.documentElement.classList.remove('svg-backdrop')
  }, [])

  return (
    <svg className="liquid-glass-defs" aria-hidden="true" focusable="false">
      <filter id="liquid-glass" x="-12%" y="-24%" width="124%" height="148%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.01 0.04" numOctaves="1" seed="3" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="18" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  )
}
