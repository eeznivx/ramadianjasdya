import { useEffect, useState } from 'react'
import { play } from '@anaarsonist/ruido'
import { siteConfig } from '../data/siteConfig'
import { useLanyard, useNow } from '../hooks/useLanyard'
import {
  activityImageUrl,
  activityVerb,
  avatarUrl,
  customStatus,
  customStatusText,
  DISCORD_PROFILE_URL,
  displayName,
  formatElapsed,
  primaryActivity,
  spotifyProgress,
  STATUS_LABELS,
} from '../lib/lanyard'

export function DiscordPresence() {
  const { presence, loadState } = useLanyard()
  const activity = presence ? primaryActivity(presence.activities) : null
  const spotify = presence?.listening_to_spotify ? presence.spotify : null
  const needsClock = Boolean(activity?.timestamps?.start || spotify)
  const now = useNow(needsClock)
  const [open, setOpen] = useState(false)
  const [avatarFailed, setAvatarFailed] = useState(false)
  const [failedArt, setFailedArt] = useState<string | null>(null)
  const [barMounted, setBarMounted] = useState(false)
  const [barLeaving, setBarLeaving] = useState(false)

  const user = presence?.discord_user
  const name = displayName(user, siteConfig.discord.displayName)
  const status = presence?.discord_status ?? 'offline'
  const statusLabel =
    loadState === 'loading'
      ? 'Checking Discord'
      : loadState === 'error'
        ? 'Presence unavailable'
        : STATUS_LABELS[status]
  const custom = presence ? customStatusText(customStatus(presence.activities)) : null
  const avatar = avatarFailed ? siteConfig.assets.avatar : (avatarUrl(user) ?? siteConfig.assets.avatar)
  const activityImage = activity ? activityImageUrl(activity) : null
  const art = spotify?.album_art_url ?? activityImage ?? avatar
  const artFailed = failedArt === art
  const kicker = spotify
    ? 'Listening now'
    : activity
      ? activityVerb(activity)
      : statusLabel
  const title = spotify
    ? spotify.song
    : activity
      ? activity.details || activity.name
      : loadState === 'error'
        ? 'Could not load live Discord status.'
        : custom || 'Not doing anything right now'
  const subtitle = spotify
    ? spotify.artist
    : activity
      ? [activity.name !== title ? activity.name : null, activity.state].filter(Boolean).join(' · ')
      : `@${user?.username ?? siteConfig.discord.username}`
  const progress = spotify ? spotifyProgress(spotify, now) : null
  const visible =
    loadState === 'ready' &&
    (status === 'online' || status === 'idle' || status === 'dnd')

  if (visible && (!barMounted || barLeaving)) {
    setBarMounted(true)
    setBarLeaving(false)
  } else if (!visible && barMounted && !barLeaving) {
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) setBarMounted(false)
    else setBarLeaving(true)
  }

  if (!visible && open) setOpen(false)

  useEffect(() => {
    if (!barLeaving) return
    const id = window.setTimeout(() => {
      setBarMounted(false)
      setBarLeaving(false)
    }, 280)
    return () => window.clearTimeout(id)
  }, [barLeaving])

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        play('close', { emphasis: 'subtle' })
        setOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (!barMounted) return null

  return (
    <>
      <button
        type="button"
        className={`presence-bar${open ? ' is-open' : ''}${barLeaving ? ' is-leaving' : ''}`}
        onClick={() => {
          play('open', { emphasis: 'subtle' })
          setOpen(true)
        }}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${name} on Discord, ${statusLabel}`}
      >
        <span className="presence-bar-art">
          <img
            src={artFailed ? avatar : art}
            alt=""
            onError={() => {
              if (art === avatar) setAvatarFailed(true)
              else setFailedArt(art)
            }}
          />
          {spotify ? (
            <span className="presence-bar-badge is-spotify" aria-hidden="true">
              <SpotifyIcon />
            </span>
          ) : (
            <span
              className={`presence-bar-badge is-${loadState === 'ready' ? status : 'offline'}`}
              aria-hidden="true"
            />
          )}
        </span>
        <span className="presence-bar-copy">
          <span className="presence-bar-kicker">{kicker}</span>
          <span className="presence-bar-title">
            {title}
            {subtitle ? <span className="presence-bar-sub"> — {subtitle}</span> : null}
          </span>
          {progress ? (
            <span className="presence-bar-progress" aria-hidden="true">
              <span style={{ transform: `scaleX(${progress.ratio})` }} />
            </span>
          ) : activity?.timestamps?.start ? (
            <span className="presence-bar-meta">{formatElapsed(activity.timestamps.start, now)}</span>
          ) : null}
        </span>
      </button>

      {open ? (
        <div
          className="presence-modal-backdrop"
          onClick={() => {
            play('close', { emphasis: 'subtle' })
            setOpen(false)
          }}
        >
          <div
            className="presence-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="presence-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="presence-modal-close"
              onClick={() => {
                play('close', { emphasis: 'subtle' })
                setOpen(false)
              }}
              aria-label="Close"
            >
              ×
            </button>
            <div className="presence-modal-head">
              <span className="presence-modal-art">
                <img src={artFailed ? avatar : art} alt="" />
                {spotify ? (
                  <span className="presence-bar-badge is-spotify" aria-hidden="true">
                    <SpotifyIcon />
                  </span>
                ) : (
                  <span
                    className={`presence-bar-badge is-${loadState === 'ready' ? status : 'offline'}`}
                    aria-hidden="true"
                  />
                )}
              </span>
              <div>
                <p className="presence-bar-kicker">{kicker}</p>
                <h2 id="presence-modal-title">{title}</h2>
                {subtitle ? <p className="presence-modal-sub">{subtitle}</p> : null}
                {progress ? (
                  <div className="presence-modal-progress">
                    <span className="presence-bar-progress">
                      <span style={{ transform: `scaleX(${progress.ratio})` }} />
                    </span>
                    <p>
                      {progress.elapsedLabel} / {progress.durationLabel}
                    </p>
                  </div>
                ) : activity?.timestamps?.start ? (
                  <p className="presence-modal-sub">{formatElapsed(activity.timestamps.start, now)}</p>
                ) : null}
              </div>
            </div>

            <p className="presence-modal-body">
              Live Discord presence for {name}, updated over Lanyard. Status: {statusLabel}.
              {spotify && activity
                ? ` Also ${activityVerb(activity).toLowerCase()} ${activity.name}.`
                : null}
            </p>

            <div className="presence-modal-actions">
              <a
                href={DISCORD_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => play('tap', { emphasis: 'subtle' })}
              >
                Open Discord
              </a>
              {spotify ? (
                <a
                  href={`https://open.spotify.com/track/${spotify.track_id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => play('tap', { emphasis: 'subtle' })}
                >
                  Open in Spotify
                </a>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  )
}

function SpotifyIcon() {
  return (
    <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4.6 14.4a.75.75 0 0 1-1.03.25c-2.82-1.72-6.37-2.11-10.55-1.16a.75.75 0 1 1-.33-1.46c4.56-1.04 8.48-.59 11.66 1.34a.75.75 0 0 1 .25 1.03Zm1.23-2.74a.9.9 0 0 1-1.24.3c-3.23-1.98-8.15-2.56-11.97-1.4a.9.9 0 1 1-.52-1.72c4.37-1.32 9.79-.68 13.43 1.56a.9.9 0 0 1 .3 1.26Zm.1-2.85c-3.87-2.3-10.26-2.51-13.95-1.39a1.05 1.05 0 1 1-.61-2.01c4.24-1.29 11.3-1.04 15.76 1.61a1.05 1.05 0 0 1-1.2 1.79Z"
      />
    </svg>
  )
}
