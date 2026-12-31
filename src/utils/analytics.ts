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
 *   content_opened (case study with its view, note, studio piece), read_depth
 *   case_study_view_changed (quick or full)
 *   section_reached (with via: position, scroll or jump), section_jumped
 *   page_exited (how the page was left, last section, active seconds,
 *     seconds per section), embed_engaged, page_printed
 *   page_not_found, and any element marked data-track="event_name"
 */
import type { PostHog } from 'posthog-js'
import { BIO } from '../data/portfolio'
import { currentView } from './view'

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
export function track(event: string, props: Record<string, unknown> = {}, beacon = false) {
  if (enabled) capture(event, { path: location.pathname, ...props }, beacon)
}

function capture(event: string, props: Record<string, unknown>, beacon = false) {
  // sendBeacon survives the tab closing; a normal request may not.
  if (client) client.capture(event, props, beacon ? { transport: 'sendBeacon' } : undefined)
  else queue.push([event, props])
}

/** The part of the page an element sits in. */
function areaOf(el: Element) {
  const region = el.closest('section[id], header, footer, nav')
  return region ? region.id || region.tagName.toLowerCase() : 'page'
}

const textOf = (el: Element) => (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 80)
const now = () => performance.now()

// The last link that leads to another page, inside the site or out of it.
let lastLink: { path: string; area: string; label: string; outbound: boolean; at: number } | null = null
// A link counts as the cause of a page change only if it came just before.
const LINK_WINDOW_MS = 3000
// When the browser's back or forward button was last used. Listened for from
// module load in the capture phase, so it is set before the router, which
// registers its own listener first, renders the new page.
let backAt = -Infinity
if (typeof window !== 'undefined') window.addEventListener('popstate', () => (backAt = now()), true)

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
    const link = { area: props.area, label: textOf(a), at: now() }
    if (a.protocol === 'mailto:') track('email_clicked', props)
    else if (a.pathname.toLowerCase() === '/resume.pdf') {
      track('resume_opened', { ...props, method: a.hasAttribute('download') ? 'download' : 'open' })
      lastLink = { ...link, path: a.pathname, outbound: true }
    } else if (a.protocol.startsWith('http') && a.origin !== location.origin) {
      track('outbound_link_clicked', { ...props, url: a.href, label: link.label })
      lastLink = { ...link, path: a.href, outbound: true }
    } else if (hash.startsWith('#')) {
      page.move = 'jump'
      if (a.closest('nav[aria-label="Sections"], #stops-menu')) track('section_jumped', { section: hash.slice(1) })
    } else if (a.origin === location.origin) {
      lastLink = { ...link, path: a.pathname, outbound: false }
    }
  }
  document.addEventListener('click', onClick, true)
  // Middle click opens a new tab without firing "click".
  document.addEventListener('auxclick', (e) => e.button === 1 && onClick(e), true)
}

/**
 * How the screen last moved: "position" when nothing the reader did moved it
 * (landing, or the browser restoring the scroll on back), "scroll" for their
 * own scrolling, "jump" for an in-page link.
 */
type Move = 'position' | 'scroll' | 'jump'

/** What has been recorded for the page being read; replaced on every route change. */
type PageState = {
  path: string
  openedAt: number
  /** Time the tab was in view, banked whenever it is hidden. */
  activeMs: number
  visibleSince: number | null
  sections: Set<string>
  /** Section across the middle of the screen, and the active time it got there. */
  current: string | null
  currentSince: number
  sectionMs: Map<string, number>
  /** Each read-depth mark, with when it was first passed. */
  crossed: Map<number, { seconds: number; active: number }>
  /** The highest mark sent so far. */
  depth: number
  embeds: Set<string>
  move: Move
  exited: boolean
}

function freshPage(path: string): PageState {
  return {
    path,
    openedAt: now(),
    activeMs: 0,
    visibleSince: document.visibilityState === 'visible' ? now() : null,
    sections: new Set(),
    current: null,
    currentSince: 0,
    sectionMs: new Map(),
    crossed: new Map(),
    depth: 0,
    embeds: new Set(),
    move: 'position',
    exited: false,
  }
}

let page = freshPage('')
let scrollTimer = 0
let dwellTimer = 0
let frame = 0
// Nothing counts as read before this long on the page.
const DWELL_MS = 5000
const MARKS = [25, 50, 75, 100]

const activeMs = () => page.activeMs + (page.visibleSince === null ? 0 : now() - page.visibleSince)
const secs = (ms: number) => Math.round(ms / 100) / 10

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

/** How far through the piece the bottom of the screen is, or null off a piece. */
function readFraction() {
  const content = contentOf(page.path)
  if (!content || content.type === 'studio') return null
  // The piece itself, not the contact band and footer under it.
  const body = document.querySelector(content.type === 'note' ? 'main article' : 'main')
  const box = body?.getBoundingClientRect()
  return box?.height ? (innerHeight - box.top) / box.height : null
}

/** Adds the time spent on the current section so far. */
function settleSection() {
  const t = activeMs()
  if (page.current) page.sectionMs.set(page.current, (page.sectionMs.get(page.current) ?? 0) + t - page.currentSince)
  page.currentSince = t
}

/**
 * Cheap enough for every scroll frame: notes which section is being read and
 * the moment each depth mark is passed, without sending anything.
 */
function sample() {
  if (location.pathname !== page.path) return
  let current: string | null = null
  const middle = innerHeight / 2
  document.querySelectorAll('main section[id]').forEach((s) => {
    const { top, bottom } = s.getBoundingClientRect()
    // Last match wins, so a nested section beats the one around it.
    if (top <= middle && bottom > middle) current = s.id
  })
  if (current !== page.current) {
    settleSection()
    page.current = current
  }
  const read = readFraction()
  if (read === null) return
  for (const percent of MARKS) {
    if (page.crossed.has(percent) || read < Math.min(percent / 100, 0.98)) continue
    page.crossed.set(percent, { seconds: Math.round((now() - page.openedAt) / 1000), active: Math.round(activeMs() / 1000) })
  }
}

/** Sends the sections reached and depth marks passed, once scrolling pauses. */
function checkScroll() {
  if (location.pathname !== page.path) return
  sample()
  document.querySelectorAll('main section[id]').forEach((s) => {
    const { top, bottom } = s.getBoundingClientRect()
    if (page.sections.has(s.id) || top > innerHeight * 0.6 || bottom < innerHeight * 0.4) return
    page.sections.add(s.id)
    track('section_reached', { section: s.id, via: page.move })
  })

  const content = contentOf(page.path)
  if (!content || now() - page.openedAt < DWELL_MS) return
  // Each mark keeps the time it was passed, so marks sent together after the
  // dwell still tell a skim from a read.
  for (const percent of MARKS) {
    const at = page.crossed.get(percent)
    if (!at || percent <= page.depth) continue
    page.depth = percent
    track('read_depth', { ...content, percent, seconds_on_page: at.seconds, active_seconds: at.active })
  }
}

/** One summary of the page as it is left: where the reader stopped, and how long they spent. */
function exitPage(how: string, to?: string) {
  if (!page.path || page.exited) return
  sample()
  settleSection()
  page.exited = true
  const content = contentOf(page.path)
  const sectionSeconds = Object.fromEntries(
    [...page.sectionMs].filter(([, ms]) => ms >= 500).map(([id, ms]) => [id, secs(ms)]),
  )
  const marks = [...page.crossed.keys()]
  track(
    'page_exited',
    {
      path: page.path,
      ...content,
      how,
      to,
      last_section: page.current,
      max_depth: content && marks.length ? Math.max(...marks) : undefined,
      seconds_on_page: secs(now() - page.openedAt),
      active_seconds: secs(activeMs()),
      section_seconds: sectionSeconds,
    },
    how !== 'navigated' && how !== 'back',
  )
}

/** Called by the router on every page, including the first. */
export function trackPage(path: string) {
  if (!enabled || path === page.path) return
  const from = page.path || 'landing'
  // Only a page change straight after the button counts, so a stale press never carries over.
  const back = now() - backAt < 1000
  backAt = -Infinity
  exitPage(back ? 'back' : 'navigated', path)
  page = freshPage(path)
  const content = contentOf(path)
  if (content) {
    const link = lastLink && !lastLink.outbound && lastLink.path === path && now() - lastLink.at < LINK_WINDOW_MS ? lastLink : null
    track('content_opened', { ...content, view: content.type === 'case_study' ? currentView() : undefined, from, link_area: link?.area, link_label: link?.label, via: back ? 'back' : link ? 'link' : from === 'landing' ? 'landing' : 'other' })
  }
  // A short piece fits the screen and never scrolls, so look once regardless.
  window.clearTimeout(dwellTimer)
  dwellTimer = window.setTimeout(checkScroll, DWELL_MS + 100)
}

const SCROLL_KEYS = new Set(['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '])

function trackReading() {
  window.addEventListener(
    'scroll',
    () => {
      if (!frame) frame = requestAnimationFrame(() => ((frame = 0), sample()))
      // Sent after scrolling pauses briefly, not on every frame.
      window.clearTimeout(scrollTimer)
      scrollTimer = window.setTimeout(checkScroll, 400)
    },
    { passive: true },
  )
  // Input the reader gave, as opposed to the page or browser moving the screen.
  const scrolled = () => (page.move = 'scroll')
  window.addEventListener('wheel', scrolled, { passive: true })
  window.addEventListener('touchmove', scrolled, { passive: true })
  window.addEventListener('keydown', (e) => SCROLL_KEYS.has(e.key) && scrolled())
  // Dragging the scrollbar lands on the root element.
  window.addEventListener('pointerdown', (e) => e.target === document.documentElement && scrolled())

  // Only time with the tab in view counts as reading.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && page.visibleSince !== null) {
      page.activeMs += now() - page.visibleSince
      page.visibleSince = null
    } else if (document.visibilityState === 'visible' && page.visibleSince === null) {
      page.visibleSince = now()
    }
  })
  window.addEventListener('pagehide', () => {
    const outbound = lastLink?.outbound && now() - lastLink.at < LINK_WINDOW_MS ? lastLink : null
    // Closing the tab, typing an address and going back off the site look the same here.
    exitPage(outbound ? 'outbound' : 'left_site', outbound?.path)
  })
  // Back to a page kept in the browser's cache: read it as a fresh visit to the page.
  window.addEventListener('pageshow', (e) => {
    if (e.persisted && page.exited) page = freshPage(location.pathname)
  })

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
