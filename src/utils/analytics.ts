/**
 * Visit analytics with nothing stored in a visitor's browser, so no consent
 * banner: PostHog in cookieless mode, with session replay and surveys off.
 * PostHog also needs "Cookieless server hash mode" turned on in the project,
 * or it silently drops every event.
 *
 * To leave your own visits out, open the site once with ?analytics=off
 * (?analytics=on undoes it). That is the only thing ever written to storage,
 * and only when asked for.
 *
 * Events, besides PostHog's own pageviews, clicks and heatmaps:
 *   resume_opened, email_clicked, email_copied, outbound_link_clicked
 *   content_opened (case study, note, studio piece), read_depth
 *   section_reached, section_jumped, embed_engaged, page_printed
 *   page_not_found, and any element marked data-track="event_name"
 */
import type { PostHog } from 'posthog-js'
import { BIO } from '../data/portfolio'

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
let enabled = false
// ?ref= from the landing URL, held in memory so the whole visit carries it.
let ref: string | null = null
// Events from before the library arrives are held, not lost.
const queue: [string, Record<string, unknown>][] = []

/** Sends a named event. Does nothing off the live site or when opted out. */
export function track(event: string, props: Record<string, unknown> = {}) {
  if (enabled) capture(event, { path: location.pathname, ...props })
}

function capture(event: string, props: Record<string, unknown>) {
  if (client) client.capture(event, props)
  else queue.push([event, props])
}

/** The part of the page an element sits in. */
function areaOf(el: Element) {
  const region = el.closest('section[id], header, footer, nav')
  return region ? region.id || region.tagName.toLowerCase() : 'page'
}

const textOf = (el: Element) => (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 80)

function trackClicks() {
  const onClick = (e: MouseEvent) => {
    const target = e.target as Element | null
    const marked = target?.closest?.('[data-track]') as HTMLElement | null
    if (marked) {
      track(marked.dataset.track!, { label: marked.dataset.trackLabel ?? textOf(marked), area: areaOf(marked) })
    }
    const a = target?.closest?.('a[href]') as HTMLAnchorElement | null
    if (!a) return
    const props = { area: areaOf(a) }
    const hash = a.getAttribute('href')!
    if (a.protocol === 'mailto:') track('email_clicked', props)
    else if (a.pathname.toLowerCase() === '/resume.pdf') {
      track('resume_opened', { ...props, method: a.hasAttribute('download') ? 'download' : 'open' })
    } else if (a.protocol.startsWith('http') && a.origin !== location.origin) {
      track('outbound_link_clicked', { ...props, url: a.href, label: textOf(a) })
    } else if (hash.startsWith('#') && a.closest('nav[aria-label="Sections"], #stops-menu')) {
      track('section_jumped', { section: hash.slice(1) })
    }
  }
  document.addEventListener('click', onClick, true)
  // Middle click opens a new tab without firing "click".
  document.addEventListener('auxclick', (e) => e.button === 1 && onClick(e), true)
}

// What has been recorded for the page being read; reset on every route change.
let page = { path: '', openedAt: 0, sections: new Set<string>(), depth: 0, embeds: new Set<string>() }
let scrollTimer = 0
let dwellTimer = 0
// Nothing counts as read before this long on the page.
const DWELL_MS = 5000

const CONTENT = [
  [/^\/case-studies\/([^/]+)/, 'case_study'],
  [/^\/notes\/([^/]+)/, 'note'],
  [/^\/studio\/([^/]+)/, 'studio'],
] as const

const contentOf = (path: string) => {
  for (const [pattern, type] of CONTENT) {
    const slug = path.match(pattern)?.[1]
    if (slug) return { type, slug }
  }
  return null
}

/** Records the sections reached and how far through a piece the reader is. */
function checkScroll() {
  if (location.pathname !== page.path) return
  document.querySelectorAll('main section[id]').forEach((s) => {
    const { top, bottom } = s.getBoundingClientRect()
    if (page.sections.has(s.id) || top > innerHeight * 0.6 || bottom < innerHeight * 0.4) return
    page.sections.add(s.id)
    track('section_reached', { section: s.id })
  })

  const content = contentOf(page.path)
  if (!content || content.type === 'studio' || performance.now() - page.openedAt < DWELL_MS) return
  // The piece itself, not the contact band and footer under it.
  const body = document.querySelector(content.type === 'note' ? 'main article' : 'main')
  const box = body?.getBoundingClientRect()
  if (!box?.height) return
  const read = (innerHeight - box.top) / box.height
  for (const percent of [25, 50, 75, 100]) {
    if (percent <= page.depth || read < Math.min(percent / 100, 0.98)) continue
    page.depth = percent
    // Seconds tell a skim to the bottom from a read.
    const seconds = Math.round((performance.now() - page.openedAt) / 1000)
    track('read_depth', { ...content, percent, seconds_on_page: seconds })
  }
}

/** Called by the router on every page, including the first. */
export function trackPage(path: string) {
  if (!enabled || path === page.path) return
  const from = page.path || 'landing'
  page = { path, openedAt: performance.now(), sections: new Set(), depth: 0, embeds: new Set() }
  const content = contentOf(path)
  if (content) track('content_opened', { ...content, from })
  // A short piece fits the screen and never scrolls, so look once regardless.
  window.clearTimeout(dwellTimer)
  dwellTimer = window.setTimeout(checkScroll, DWELL_MS + 100)
}

function trackReading() {
  // Checked after scrolling pauses briefly, not on every frame.
  window.addEventListener(
    'scroll',
    () => {
      window.clearTimeout(scrollTimer)
      scrollTimer = window.setTimeout(checkScroll, 400)
    },
    { passive: true },
  )
  // Clicks inside an iframe are invisible here; focus moving into one is not.
  window.addEventListener('blur', () => {
    const frame = document.activeElement
    if (!(frame instanceof HTMLIFrameElement) || page.embeds.has(frame.title)) return
    page.embeds.add(frame.title)
    track('embed_engaged', { embed: frame.title })
  })
  // Only that the address was copied, never what else was selected.
  document.addEventListener('copy', () => {
    if (window.getSelection()?.toString().includes(BIO.email)) track('email_copied')
  })
  window.addEventListener('beforeprint', () => track('page_printed'))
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
  if (ref) posthog.register({ ref })
  queue.splice(0).forEach(([event, props]) => posthog.capture(event, props))
}

export function startAnalytics() {
  readOptOutFlag()
  if (!KEY || location.hostname !== LIVE_HOST || isOptedOut()) return
  enabled = true
  ref = new URLSearchParams(location.search).get('ref')
  trackClicks()
  trackReading()
  // Fetched once the page has loaded and the main thread is free.
  const start = () => {
    const run = () => void load(KEY).catch(() => {})
    if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 3000 })
    else setTimeout(run, 1500)
  }
  if (document.readyState === 'complete') start()
  else window.addEventListener('load', start, { once: true })
}
