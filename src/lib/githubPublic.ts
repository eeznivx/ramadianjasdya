export type ContributionDay = {
  date: string
  count: number
  level?: number
}

export type GithubPublic = {
  repos: number
  followers: number
  mergedPullRequests: number
  lastYear: number
  days: ContributionDay[]
}

const USER = 'eeznivx'

type GithubUser = {
  public_repos?: number
  followers?: number
}

type SearchResult = {
  total_count?: number
}

type ContributionResponse = {
  total?: { lastYear?: number }
  contributions?: ContributionDay[]
}

async function readJson<T>(url: string): Promise<T> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`Request failed: ${response.status}`)
  return response.json() as Promise<T>
}

export async function loadGithubPublic(): Promise<GithubPublic> {
  const [user, pulls, contributions] = await Promise.all([
    readJson<GithubUser>(`https://api.github.com/users/${USER}`),
    readJson<SearchResult>(
      `https://api.github.com/search/issues?q=${encodeURIComponent(`author:${USER} type:pr is:merged`)}&per_page=1`,
    ),
    readJson<ContributionResponse>(`https://github-contributions-api.jogruber.de/v4/${USER}?y=last`),
  ])

  const days = (contributions.contributions ?? []).filter((day) => day.date && Number.isFinite(day.count))
  if (
    typeof user.public_repos !== 'number' ||
    typeof user.followers !== 'number' ||
    typeof pulls.total_count !== 'number' ||
    days.length === 0
  ) {
    throw new Error('GitHub profile data was incomplete')
  }

  return {
    repos: user.public_repos,
    followers: user.followers,
    mergedPullRequests: pulls.total_count,
    lastYear: contributions.total?.lastYear ?? days.reduce((sum, day) => sum + day.count, 0),
    days,
  }
}

export function weeksFromDays(days: ContributionDay[]) {
  if (days.length === 0) return []
  const first = new Date(`${days[0].date}T00:00:00Z`)
  const pad = first.getUTCDay()
  const cells: Array<ContributionDay | null> = Array.from({ length: pad }, () => null)
  for (const day of days) cells.push(day)
  while (cells.length % 7 !== 0) cells.push(null)

  const weeks: Array<Array<ContributionDay | null>> = []
  for (let index = 0; index < cells.length; index += 7) {
    weeks.push(cells.slice(index, index + 7))
  }
  return weeks
}

export function contributionLevel(count: number, cuts: number[]) {
  if (count <= 0) return 0
  return 1 + cuts.filter((cut) => count > cut).length
}

export function contributionCuts(days: ContributionDay[]) {
  const counts = days.map((day) => day.count).filter((count) => count > 0).sort((a, b) => a - b)
  if (counts.length === 0) return [0, 0, 0]
  return [0.25, 0.5, 0.75].map((part) => counts[Math.floor(part * (counts.length - 1))] ?? 0)
}
