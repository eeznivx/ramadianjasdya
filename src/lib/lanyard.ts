export const LANYARD_USER_ID = '216830165823520768'
export const LANYARD_REST_URL = `https://api.lanyard.rest/v1/users/${LANYARD_USER_ID}`
export const LANYARD_SOCKET_URL = 'wss://api.lanyard.rest/socket'
export const DISCORD_PROFILE_URL = `https://discord.com/users/${LANYARD_USER_ID}`

export type DiscordStatus = 'online' | 'idle' | 'dnd' | 'offline'

export type LanyardEmoji = {
  id?: string
  name?: string
  animated?: boolean
}

export type LanyardActivityAssets = {
  large_image?: string
  large_text?: string
  small_image?: string
  small_text?: string
}

export type LanyardActivity = {
  id: string
  name: string
  type: number
  state?: string
  details?: string
  application_id?: string
  timestamps?: {
    start?: number
    end?: number
  }
  assets?: LanyardActivityAssets
  emoji?: LanyardEmoji
}

export type LanyardSpotify = {
  track_id: string
  song: string
  artist: string
  album: string
  album_art_url: string
  timestamps: {
    start: number
    end: number
  }
}

export type LanyardUser = {
  id: string
  username: string
  global_name?: string | null
  display_name?: string | null
  avatar: string | null
  discriminator: string
  avatar_decoration_data?: {
    asset: string
    sku_id?: string
  } | null
}

export type LanyardPresence = {
  discord_user: LanyardUser
  discord_status: DiscordStatus
  activities: LanyardActivity[]
  listening_to_spotify: boolean
  spotify: LanyardSpotify | null
}

export type LanyardRestResponse = {
  success: boolean
  data?: LanyardPresence
}

export const STATUS_LABELS: Record<DiscordStatus, string> = {
  online: 'Online',
  idle: 'Idle',
  dnd: 'Do not disturb',
  offline: 'Offline',
}

const ACTIVITY_VERBS: Record<number, string> = {
  0: 'Playing',
  1: 'Streaming',
  2: 'Listening to',
  3: 'Watching',
  5: 'Competing in',
}

export function displayName(user: LanyardUser | undefined, fallback: string) {
  return user?.display_name || user?.global_name || user?.username || fallback
}

export function avatarUrl(user: LanyardUser | undefined) {
  if (!user) return null
  if (!user.avatar) {
    const index = Number((BigInt(user.id) >> 22n) % 6n)
    return `https://cdn.discordapp.com/embed/avatars/${index}.png`
  }
  const animated = user.avatar.startsWith('a_')
  const ext = animated ? 'gif' : 'webp'
  return `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.${ext}?size=128`
}

export function decorationUrl(user: LanyardUser | undefined) {
  const asset = user?.avatar_decoration_data?.asset
  if (!asset) return null
  return `https://cdn.discordapp.com/avatar-decoration-presets/${asset}.webp?size=96&passthrough=true`
}

export function activityImageUrl(activity: LanyardActivity) {
  const image = activity.assets?.large_image
  if (!image) return null
  if (image.startsWith('mp:')) return `https://media.discordapp.net/${image.slice(3)}`
  if (image.startsWith('spotify:')) return `https://i.scdn.co/image/${image.slice(8)}`
  if (image.startsWith('https://')) return image
  if (activity.application_id) {
    return `https://cdn.discordapp.com/app-assets/${activity.application_id}/${image}.png`
  }
  return null
}

export function customStatus(activities: LanyardActivity[]) {
  return activities.find((activity) => activity.type === 4) ?? null
}

export function primaryActivity(activities: LanyardActivity[]) {
  return (
    activities.find((activity) => activity.type !== 4 && activity.name !== 'Spotify') ?? null
  )
}

export function activityVerb(activity: LanyardActivity) {
  return ACTIVITY_VERBS[activity.type] ?? 'Playing'
}

export function formatElapsed(start: number, now: number) {
  const total = Math.max(0, Math.floor((now - start) / 1000))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  const clock =
    hours > 0
      ? `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
      : `${minutes}:${String(seconds).padStart(2, '0')}`
  return `${clock} elapsed`
}

export function spotifyProgress(spotify: LanyardSpotify, now: number) {
  const duration = Math.max(1, spotify.timestamps.end - spotify.timestamps.start)
  const elapsed = Math.min(duration, Math.max(0, now - spotify.timestamps.start))
  return {
    ratio: elapsed / duration,
    elapsedLabel: formatClock(elapsed),
    durationLabel: formatClock(duration),
  }
}

function formatClock(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

export function customStatusText(activity: LanyardActivity | null) {
  if (!activity) return null
  const emoji = activity.emoji?.name
  const text = activity.state?.trim()
  if (emoji && text) return `${emoji} ${text}`
  return text || emoji || null
}

export function extractPresence(payload: unknown, userId: string): LanyardPresence | null {
  if (!payload || typeof payload !== 'object') return null
  if ('discord_user' in payload) return payload as LanyardPresence
  const mapped = (payload as Record<string, LanyardPresence>)[userId]
  return mapped ?? null
}
