import { play, setEnabled, setVolume, unlock } from '@anaarsonist/ruido'

const KEY = 'ramadian-sound'
const VOLUME = 0.62

function readOn() {
  if (typeof window === 'undefined') return true
  return window.localStorage.getItem(KEY) !== 'off'
}

export function restoreSound() {
  const on = readOn()
  setEnabled(on)
  setVolume(VOLUME)
  return on
}

export async function setSound(on: boolean) {
  window.localStorage.setItem(KEY, on ? 'on' : 'off')
  setEnabled(on)
  setVolume(VOLUME)
  if (!on) return
  await unlock()
  play('toggle', { pitch: 2 })
}
