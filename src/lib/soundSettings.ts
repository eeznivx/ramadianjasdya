import { setEnabled, setVolume } from '@anaarsonist/ruido'

const VOLUME = 0.62

export function enableSound() {
  setEnabled(true)
  setVolume(VOLUME)
}
