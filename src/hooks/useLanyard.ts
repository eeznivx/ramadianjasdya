import { useEffect, useState } from 'react'
import {
  extractPresence,
  LANYARD_REST_URL,
  LANYARD_SOCKET_URL,
  LANYARD_USER_ID,
  type LanyardPresence,
  type LanyardRestResponse,
} from '../lib/lanyard'

export type LanyardLoadState = 'loading' | 'ready' | 'error'

type LanyardState = {
  presence: LanyardPresence | null
  loadState: LanyardLoadState
}

const INITIAL_STATE: LanyardState = {
  presence: null,
  loadState: 'loading',
}

function closeSocket(socket: WebSocket | null) {
  if (!socket) return
  if (socket.readyState === WebSocket.CONNECTING) {
    socket.addEventListener('open', () => socket.close(), { once: true })
    return
  }
  if (socket.readyState === WebSocket.OPEN) socket.close()
}

export function useLanyard() {
  const [state, setState] = useState<LanyardState>(INITIAL_STATE)

  useEffect(() => {
    let cancelled = false
    let socket: WebSocket | null = null
    let heartbeatId = 0
    let reconnectId = 0
    let reconnectAttempt = 0
    let restSettled = false

    const applyPresence = (presence: LanyardPresence) => {
      if (cancelled) return
      setState({ presence, loadState: 'ready' })
    }

    const markErrorIfEmpty = () => {
      if (cancelled) return
      setState((current) =>
        current.presence ? current : { presence: null, loadState: 'error' },
      )
    }

    const loadRest = async () => {
      try {
        const response = await fetch(LANYARD_REST_URL)
        if (!response.ok) throw new Error(`Lanyard REST ${response.status}`)
        const body = (await response.json()) as LanyardRestResponse
        if (!body.success || !body.data) throw new Error('Lanyard REST unsuccessful')
        restSettled = true
        applyPresence(body.data)
      } catch {
        restSettled = true
        markErrorIfEmpty()
      }
    }

    const clearHeartbeat = () => {
      if (heartbeatId) {
        window.clearInterval(heartbeatId)
        heartbeatId = 0
      }
    }

    const scheduleReconnect = () => {
      if (cancelled) return
      const delay = Math.min(30_000, 1000 * 2 ** reconnectAttempt)
      reconnectAttempt += 1
      reconnectId = window.setTimeout(connect, delay)
    }

    const connect = () => {
      if (cancelled) return
      clearHeartbeat()
      closeSocket(socket)

      const next = new WebSocket(LANYARD_SOCKET_URL)
      socket = next

      next.addEventListener('message', (event) => {
        if (cancelled || socket !== next) return
        try {
          const message = JSON.parse(String(event.data)) as {
            op: number
            t?: string
            d?: { heartbeat_interval?: number } & Record<string, unknown>
          }

          if (message.op === 1) {
            const interval = message.d?.heartbeat_interval ?? 30_000
            next.send(JSON.stringify({ op: 2, d: { subscribe_to_id: LANYARD_USER_ID } }))
            clearHeartbeat()
            heartbeatId = window.setInterval(() => {
              if (next.readyState === WebSocket.OPEN) {
                next.send(JSON.stringify({ op: 3 }))
              }
            }, interval)
            return
          }

          if (message.op === 0 && (message.t === 'INIT_STATE' || message.t === 'PRESENCE_UPDATE')) {
            const presence = extractPresence(message.d, LANYARD_USER_ID)
            if (presence) {
              reconnectAttempt = 0
              applyPresence(presence)
            }
          }
        } catch {
          // Ignore malformed frames; REST remains the fallback.
        }
      })

      next.addEventListener('close', () => {
        if (cancelled || socket !== next) return
        clearHeartbeat()
        if (restSettled) markErrorIfEmpty()
        scheduleReconnect()
      })
    }

    const onVisible = () => {
      if (document.visibilityState !== 'visible' || cancelled) return
      if (!socket || socket.readyState === WebSocket.CLOSED || socket.readyState === WebSocket.CLOSING) {
        window.clearTimeout(reconnectId)
        connect()
      }
    }

    void loadRest()
    connect()
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      cancelled = true
      clearHeartbeat()
      window.clearTimeout(reconnectId)
      document.removeEventListener('visibilitychange', onVisible)
      closeSocket(socket)
    }
  }, [])

  return state
}

export function useNow(enabled: boolean) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!enabled) return
    const tick = () => setNow(Date.now())
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [enabled])

  return now
}
