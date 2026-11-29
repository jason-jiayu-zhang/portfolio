/**
 * Visit analytics with nothing stored in a visitor's browser, so no consent
 * banner: PostHog in cookieless mode, with session replay and surveys off.
 * PostHog also needs "Cookieless server hash mode" turned on in the project,
 * or it silently drops every event.
 *
 * To leave your own visits out, open the site once with ?analytics=off
 * (?analytics=on undoes it). That is the only thing ever written to storage,
 * and only when asked for.
 */
import type { PostHog } from 'posthog-js'

const KEY = import.meta.env.VITE_POSTHOG_KEY as string | undefined
// Production only: no localhost, preview deploys or the resume PDF build.
const LIVE_HOST = 'jason.zhangjiayu.com'
const OPT_OUT = 'analytics-off'
// Rewritten to PostHog in vercel.json, so fewer blockers drop events.
const PROXY = '/summit-log'

export function isOptedOut() {
  try {
    return localStorage.getItem(OPT_OUT) === '1'
  } catch {
    return false
  }
}

function readOptOutFlag() {
  const flag = new URLSearchParams(location.search).get('analytics')
  try {
    if (flag === 'off') localStorage.setItem(OPT_OUT, '1')
    if (flag === 'on') localStorage.removeItem(OPT_OUT)
  } catch {
    /* storage unavailable: nothing to remember */
  }
}

let client: PostHog | null = null
// Clicks made before the library arrives are held, not lost.
const queue: [string, Record<string, unknown>][] = []

function capture(event: string, props: Record<string, unknown>) {
  if (client) client.capture(event, props)
  else queue.push([event, props])
}

/** The part of the page an element sits in. */
function areaOf(el: Element) {
  const region = el.closest('section[id], header, footer, nav')
  return region ? region.id || region.tagName.toLowerCase() : 'page'
}

function trackClicks() {
  const onClick = (e: MouseEvent) => {
    const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
    if (!a) return
    const props = { path: location.pathname, area: areaOf(a) }
    if (a.protocol === 'mailto:') capture('email_clicked', props)
    else if (a.pathname.toLowerCase() === '/resume.pdf') capture('resume_opened', props)
    else if (a.protocol.startsWith('http') && a.origin !== location.origin) {
      capture('outbound_link_clicked', { ...props, url: a.href })
    }
  }
  document.addEventListener('click', onClick, true)
  // Middle click opens a new tab without firing "click".
  document.addEventListener('auxclick', (e) => e.button === 1 && onClick(e), true)
}

/** Records each section once per page visit, when the reader scrolls to it. */
function trackSections() {
  let path = ''
  const seen = new Set<string>()
  let timer = 0
  const check = () => {
    timer = 0
    if (location.pathname !== path) {
      path = location.pathname
      seen.clear()
    }
    document.querySelectorAll('main section[id]').forEach((s) => {
      const { top, bottom } = s.getBoundingClientRect()
      if (seen.has(s.id) || top > innerHeight * 0.6 || bottom < innerHeight * 0.4) return
      seen.add(s.id)
      capture('section_reached', { section: s.id, path })
    })
  }
  // Checked after scrolling pauses briefly, not on every frame.
  window.addEventListener(
    'scroll',
    () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(check, 400)
    },
    { passive: true },
  )
}

async function load(key: string) {
  const { default: posthog } = await import('posthog-js')
  posthog.init(key, {
    api_host: PROXY,
    ui_host: 'https://us.posthog.com',
    defaults: '2026-08-30',
    cookieless_mode: 'always',
    person_profiles: 'never',
    disable_session_recording: true,
    disable_surveys: true,
    autocapture: true,
    capture_pageview: 'history_change',
    capture_pageleave: true,
    capture_heatmaps: true,
    capture_dead_clicks: true,
    capture_exceptions: true,
    capture_performance: true,
    // ?ref=company on a link you send shows up as the "ref" property.
    custom_campaign_params: ['ref'],
  })
  client = posthog
  queue.splice(0).forEach(([event, props]) => posthog.capture(event, props))
}

export function startAnalytics() {
  readOptOutFlag()
  if (!KEY || location.hostname !== LIVE_HOST || isOptedOut()) return
  trackClicks()
  trackSections()
  // Fetched once the page has loaded and the main thread is free.
  const start = () => {
    const run = () => void load(KEY).catch(() => {})
    if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 3000 })
    else setTimeout(run, 1500)
  }
  if (document.readyState === 'complete') start()
  else window.addEventListener('load', start, { once: true })
}
