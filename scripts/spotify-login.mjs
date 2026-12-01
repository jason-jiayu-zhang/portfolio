// Signs in to Spotify once and saves SPOTIFY_REFRESH_TOKEN to .env.local.
// Needs SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET there first. The token lasts
// six months; rerun this and update the value on Vercel to renew it.
import { randomBytes } from 'node:crypto'
import { chmodSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { parseEnv } from 'node:util'

const ENV = fileURLToPath(new URL('../.env.local', import.meta.url))
const REDIRECT = 'http://127.0.0.1:8888/callback'

const text = existsSync(ENV) ? readFileSync(ENV, 'utf8') : ''
const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret } = parseEnv(text)
if (!id || !secret) {
  console.error('Add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET to .env.local first.')
  process.exit(1)
}

const state = randomBytes(16).toString('hex')
const login = `https://accounts.spotify.com/authorize?${new URLSearchParams({
  response_type: 'code', client_id: id, scope: 'user-top-read', redirect_uri: REDIRECT, state,
})}`

const server = createServer(async (req, res) => {
  const url = new URL(req.url, REDIRECT)
  if (url.pathname !== '/callback' || url.searchParams.get('state') !== state) {
    res.writeHead(404).end()
    return
  }
  try {
    const code = url.searchParams.get('code')
    if (!code) throw new Error(`Login was not approved (${url.searchParams.get('error')})`)
    const reply = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: { Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString('base64')}` },
      body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: REDIRECT }),
    })
    const { refresh_token } = await reply.json()
    if (!refresh_token) throw new Error(`Spotify refused the login (${reply.status})`)
    const kept = text.split('\n').filter((l) => !l.startsWith('SPOTIFY_REFRESH_TOKEN=')).join('\n').trimEnd()
    writeFileSync(ENV, `${kept}\nSPOTIFY_REFRESH_TOKEN=${refresh_token}\n`, { mode: 0o600 })
    chmodSync(ENV, 0o600)
    res.end('Saved. You can close this tab.')
    const renew = new Date()
    renew.setMonth(renew.getMonth() + 6)
    console.log(`Saved to .env.local. Copy the value to Vercel and renew by ${renew.toDateString()}.`)
  } catch (err) {
    res.end('Login failed. See the terminal.')
    console.error(err.message)
    process.exitCode = 1
  }
  server.close()
  server.closeAllConnections()
})
server.listen(8888, '127.0.0.1', () => console.log(`Open this to sign in:\n\n${login}\n`))
