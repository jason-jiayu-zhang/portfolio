// GET /api/rotation: most-played Spotify tracks of the last four weeks.
// Spotify's own On Repeat playlist isn't readable through the API; this is the
// closest thing to it. The site falls back to ROTATIONS whenever this fails.
const COUNT = 8

// SPOTIFY_BLOCKED: track or artist names to keep off the site, separated by "|"
// (case-insensitive, exact). It lives in the environment, not the repo.
const blockedNames = () =>
  new Set((process.env.SPOTIFY_BLOCKED ?? '').split('|').map((n) => n.trim().toLowerCase()).filter(Boolean))

interface SpotifyTrack {
  name: string
  artists: { id: string; name: string }[]
  external_urls: { spotify: string }
}

async function spotify<T>(url: string, init: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(5000) })
  // Status only: response bodies stay out of the logs.
  if (!res.ok) throw new Error(`Spotify ${new URL(url).pathname} answered ${res.status}`)
  return (await res.json()) as T
}

async function topTracks() {
  const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret, SPOTIFY_REFRESH_TOKEN: refresh } = process.env
  if (!id || !secret || !refresh) throw new Error('Spotify credentials are not set')

  // A 400 here usually means the login passed its six-month limit: run
  // `npm run spotify-login` and update SPOTIFY_REFRESH_TOKEN on Vercel.
  const { access_token } = await spotify<{ access_token: string }>('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}` },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refresh }),
  })
  const { items } = await spotify<{ items: SpotifyTrack[] }>(
    'https://api.spotify.com/v1/me/top/tracks?time_range=short_term&limit=50',
    { headers: { Authorization: `Bearer ${access_token}` } },
  )

  const blocked = blockedNames()
  const shown = new Set<string>()
  return items
    .filter((t) => ![t.name, ...t.artists.map((a) => a.name)].some((n) => blocked.has(n.toLowerCase())))
    // Ranked order: a track stays only if none of its artists, features included,
    // is already on the list. Skipped tracks don't use up their artists.
    .filter((t) => {
      if (t.artists.some((a) => shown.has(a.id))) return false
      t.artists.forEach((a) => shown.add(a.id))
      return true
    })
    .map((t) => ({ artist: t.artists.map((a) => a.name).join(', '), note: t.name, url: t.external_urls.spotify }))
    .slice(0, COUNT)
}

// Seconds until the next Monday 16:30 UTC, half an hour before the weekly check.
function untilRefresh(now = new Date()) {
  const next = new Date(now)
  next.setUTCHours(16, 30, 0, 0)
  next.setUTCDate(next.getUTCDate() + ((8 - next.getUTCDay()) % 7))
  if (next <= now) next.setUTCDate(next.getUTCDate() + 7)
  return Math.ceil((next.getTime() - now.getTime()) / 1000)
}

export async function GET() {
  try {
    const tracks = await topTracks()
    return Response.json({ tracks }, {
      // Browsers recheck; Vercel's CDN holds its copy until Monday's refresh. No
      // stale-while-revalidate, or the check at 17:00 could read last week's list.
      headers: { 'Cache-Control': `public, max-age=0, s-maxage=${untilRefresh()}, stale-if-error=604800` },
    })
  } catch (err) {
    console.error('[rotation]', err instanceof Error ? err.message : 'unknown error')
    return Response.json({ tracks: [] }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }
}
