import { useEffect, useState } from 'react'
import { siteConfig } from '../data/siteConfig'

function formatTime(date: Date) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: siteConfig.timezoneLabel,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date)
}

export function useClock() {
  const [time, setTime] = useState(() => formatTime(new Date()))
  const city = siteConfig.timezoneLabel

  useEffect(() => {
    const tick = () => setTime(formatTime(new Date()))
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [])

  return { time, city }
}
