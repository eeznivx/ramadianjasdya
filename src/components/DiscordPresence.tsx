import { useState } from 'react'
import { siteConfig } from '../data/siteConfig'
import { useLanyard, useNow } from '../hooks/useLanyard'
import {
  activityImageUrl,
  activityVerb,
  avatarUrl,
  customStatus,
  customStatusText,
  decorationUrl,
  DISCORD_PROFILE_URL,
  displayName,
  formatElapsed,
  primaryActivity,
  spotifyProgress,
  STATUS_LABELS,
  type LanyardSpotify,
} from '../lib/lanyard'

type DiscordPresenceProps = {
  variant?: 'home' | 'about'
}

export function DiscordPresence({ variant = 'home' }: DiscordPresenceProps) {
  const { presence, loadState } = useLanyard()
  const activity = presence ? primaryActivity(presence.activities) : null
  const spotify = presence?.listening_to_spotify ? presence.spotify : null
  const needsClock = Boolean(activity?.timestamps?.start || spotify)
  const now = useNow(needsClock)
  const [avatarFailed, setAvatarFailed] = useState(false)
  const [decorationFailed, setDecorationFailed] = useState(false)
  const [artFailed, setArtFailed] = useState(false)

  const user = presence?.discord_user
  const name = displayName(user, siteConfig.discord.displayName)
  const username = user?.username ?? siteConfig.discord.username
  const status = presence?.discord_status ?? 'offline'
  const statusLabel =
    loadState === 'loading'
      ? 'Checking Discord'
      : loadState === 'error'
        ? 'Presence unavailable'
        : STATUS_LABELS[status]
  const custom = presence ? customStatusText(customStatus(presence.activities)) : null
  const image = activity ? activityImageUrl(activity) : null
  const avatar = avatarFailed ? siteConfig.assets.avatar : (avatarUrl(user) ?? siteConfig.assets.avatar)
  const decoration = decorationFailed ? null : decorationUrl(user)
  const idleCopy =
    loadState === 'error'
      ? 'Could not load live Discord status.'
      : custom || 'Not doing anything right now'

  return (
    <a
      className={`discord-presence discord-presence-${variant}`}
      href={DISCORD_PROFILE_URL}
      target="_blank"
      rel="noreferrer"
      aria-label={`${name} on Discord, ${statusLabel}`}
    >
      <div className="discord-presence-avatar">
        <img
          src={avatar}
          alt=""
          onError={() => setAvatarFailed(true)}
        />
        {decoration ? (
          <img
            className="discord-presence-decoration"
            src={decoration}
            alt=""
            onError={() => setDecorationFailed(true)}
          />
        ) : null}
        <span className={`discord-presence-dot is-${loadState === 'ready' ? status : 'offline'}`} />
      </div>

      <div className="discord-presence-copy">
        <p className="discord-presence-kicker">Discord</p>
        <div className="discord-presence-heading">
          <strong>{name}</strong>
          <span className="discord-presence-user">@{username}</span>
        </div>
        <p className="discord-presence-status">{statusLabel}</p>
      </div>

      <div className="discord-presence-live">
        {loadState === 'loading' ? (
          <p className="discord-presence-detail">Loading live activity…</p>
        ) : spotify ? (
          <div className="discord-presence-spotify">
            {artFailed ? null : (
              <img
                src={spotify.album_art_url}
                alt={`${spotify.album} album art`}
                onError={() => setArtFailed(true)}
              />
            )}
            <div>
              <p className="discord-presence-activity">Listening to Spotify</p>
              <p className="discord-presence-title">{spotify.song}</p>
              <p className="discord-presence-detail">{spotify.artist}</p>
              <SpotifyBar spotify={spotify} now={now} />
            </div>
          </div>
        ) : activity ? (
          <div className="discord-presence-activity-block">
            {image && !artFailed ? (
              <img
                src={image}
                alt={activity.assets?.large_text || activity.name}
                onError={() => setArtFailed(true)}
              />
            ) : null}
            <div>
              <p className="discord-presence-activity">
                {activityVerb(activity)} {activity.name}
              </p>
              {activity.details ? <p className="discord-presence-title">{activity.details}</p> : null}
              {activity.state ? <p className="discord-presence-detail">{activity.state}</p> : null}
              {activity.timestamps?.start ? (
                <p className="discord-presence-detail">{formatElapsed(activity.timestamps.start, now)}</p>
              ) : null}
            </div>
          </div>
        ) : (
          <p className="discord-presence-detail">{idleCopy}</p>
        )}

        {spotify && activity ? (
          <p className="discord-presence-detail discord-presence-secondary">
            {activityVerb(activity)} {activity.name}
            {activity.details ? ` · ${activity.details}` : ''}
          </p>
        ) : null}
      </div>
    </a>
  )
}

function SpotifyBar({ spotify, now }: { spotify: LanyardSpotify | null; now: number }) {
  if (!spotify) return null
  const progress = spotifyProgress(spotify, now)

  return (
    <div className="discord-presence-progress">
      <div
        className="discord-presence-progress-track"
        role="progressbar"
        aria-label="Spotify progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress.ratio * 100)}
      >
        <span style={{ width: `${progress.ratio * 100}%` }} />
      </div>
      <p>
        {progress.elapsedLabel} / {progress.durationLabel}
      </p>
    </div>
  )
}
