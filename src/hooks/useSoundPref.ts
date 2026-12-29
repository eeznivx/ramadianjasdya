import { useEffect, useState } from 'react'
import { restoreSound, setSound } from '../lib/soundSettings'

function readOn() {
  if (typeof window === 'undefined') return true
  return window.localStorage.getItem('ramadian-sound') !== 'off'
}

export function useSoundPref() {
  const [on, setOn] = useState(readOn)

  useEffect(() => {
    restoreSound()
  }, [])

  const toggle = () => {
    const next = !on
    setOn(next)
    void setSound(next)
  }

  return { on, toggle }
}
