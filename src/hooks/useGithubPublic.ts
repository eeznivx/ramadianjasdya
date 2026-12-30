import { useEffect, useState } from 'react'
import { loadGithubPublic, type GithubPublic } from '../lib/githubPublic'

export function useGithubPublic() {
  const [data, setData] = useState<GithubPublic | null>(() => {
    try {
      const cached = sessionStorage.getItem('ramadian-github-public')
      return cached ? (JSON.parse(cached) as GithubPublic) : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    let alive = true
    loadGithubPublic()
      .then((next) => {
        if (!alive) return
        setData(next)
        sessionStorage.setItem('ramadian-github-public', JSON.stringify(next))
      })
      .catch(() => {
        // Keep any cached profile data if the live request fails.
      })
    return () => {
      alive = false
    }
  }, [])

  return data
}
