import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import NotFoundPage from './NotFoundPage'
import Altimeter from '../descent/Altimeter'
import type { Stop } from '../descent/Altimeter'
import Edge from '../descent/Edge'
import CampPeak, { Foothills } from '../descent/CampPeak'
import RouteProfile, { RouteList } from '../descent/RouteProfile'
import type { Waypoint } from '../descent/RouteProfile'
import { Arrow } from '../descent/Camp'
import { campAlt } from '../descent/terrain'
import { FloorFooter } from '../descent/Valley'
import { PROJECTS } from '../data/portfolio'
import { UPDATES } from '../data/updates'
import { useView } from '../utils/view'
import type { View } from '../utils/view'
import type { CaseStudyCallout, CaseStudyContent, CaseStudyImage, CaseStudyList } from '../types/portfolio'

type Band = 'alpine' | 'treeline' | 'lake' | 'camp' | 'valley'
type Leg = { id: string; label: string; short?: string; band: Band; waypoint?: boolean }

const VALLEY_ALT = 300
const round10 = (n: number) => Math.round(n / 10) * 10
const fmt = new Intl.NumberFormat('en-US')

const LINK_RE = /\[([^\]]+)\]\(([^)]+)\)/g
const INLINE_LINK_CLASS = 'font-medium text-cream underline decoration-1 underline-offset-[0.25em] hover:text-white'

function InlineText({ text }: { text: string }) {
  const parts: ReactNode[] = []
  let last = 0
  for (const match of text.matchAll(LINK_RE)) {
    const start = match.index ?? 0
    if (start > last) parts.push(text.slice(last, start))
    const [, label, href] = match
    parts.push(
      href.startsWith('/') ? (
        <Link key={start} to={href} className={INLINE_LINK_CLASS}>
          {label}
        </Link>
      ) : (
        <a key={start} href={href} target="_blank" rel="noreferrer" className={INLINE_LINK_CLASS}>
          {label}
        </a>
      ),
    )
    last = start + match[0].length
  }
  if (last < text.length) parts.push(text.slice(last))
  return <>{parts}</>
}

function Prose({ paragraphs, list, after, className = 'mt-5' }: { paragraphs?: string[]; list?: CaseStudyList; after?: string[]; className?: string }) {
  if (!paragraphs?.length && !list && !after?.length) return null
  const ListTag = list?.ordered ? 'ol' : 'ul'
  return (
    <div className={`cs-prose text-paper ${className}`}>
      {paragraphs?.map((p, i) => <p key={i}><InlineText text={p} /></p>)}
      {list && (
        <ListTag className={`${paragraphs?.length ? 'mt-4' : ''} space-y-2.5 pl-6 ${list.ordered ? 'list-decimal' : 'list-disc'} marker:text-sand`}>
          {list.items.map((item, i) => {
            const [lead, ...rest] = item.split(': ')
            return (
              <li key={i} className="pl-1">
                {rest.length ? (
                  <>
                    <strong className="font-bold text-cream">{lead}.</strong> <InlineText text={rest.join(': ')} />
                  </>
                ) : (
                  <InlineText text={item} />
                )}
              </li>
            )
          })}
        </ListTag>
      )}
      {after?.map((p, i) => (
        <p key={i} className={i === 0 && list ? 'mt-4' : undefined}>
          <InlineText text={p} />
        </p>
      ))}
    </div>
  )
}

function Callouts({ items }: { items: CaseStudyCallout[] }) {
  return (
    <div className="mt-6 grid max-w-[52rem] gap-4 md:grid-cols-2">
      {items.map((c, i) => (
        <div key={i}>
          {c.label && <h4 className="mb-2 text-lg font-bold text-cream">{c.label}</h4>}
          <p className="mat on-cream px-5 py-4 text-[0.95rem] leading-snug text-night">
            {c.lead && <strong className="font-bold">{c.lead} </strong>}
            {c.body}
          </p>
        </div>
      ))}
    </div>
  )
}

function Screen({ image, eager = false, caption = true }: { image: CaseStudyImage; eager?: boolean; caption?: boolean }) {
  return (
    <figure className="mat on-cream p-2 md:p-2.5">
      <img
        src={image.src}
        alt={image.description ?? image.label}
        width={1600}
        height={1200}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        {...(eager ? { fetchPriority: 'high' as const } : {})}
        className="block h-auto w-full bg-sand/50"
      />
      {caption && (
        <figcaption className="px-1 pb-0.5 pt-2.5 text-sm leading-snug">
          <span className="font-bold text-action">{image.label}</span>
          {image.description && <span className="text-night/80"> · {image.description}</span>}
        </figcaption>
      )}
    </figure>
  )
}

/** The document behind a decision, linked right under it. */
function UpdateLink({ slug }: { slug: string }) {
  const update = UPDATES.find((u) => u.slug === slug)
  if (!update) return null
  return (
    <Link
      viewTransition
      to={`/case-studies/cattlelog/updates/${slug}`}
      className="mt-3 inline-flex min-h-11 items-center gap-1.5 font-bold text-cream underline decoration-1 underline-offset-[0.4em] hover:text-white"
    >
      Design update: {update.title} <Arrow up className="h-4 w-4 shrink-0" />
    </Link>
  )
}

function MoreUpdates({ slugs }: { slugs: string[] }) {
  return (
    <div className="mt-12">
      <h3 className="max-w-[34rem] text-[1.125rem] font-bold leading-[1.35] text-cream md:text-xl">More decisions</h3>
      <ul className="mt-5 grid max-w-[52rem] gap-4 md:grid-cols-2">
        {UPDATES.filter((u) => slugs.includes(u.slug)).map((u) => (
          <li key={u.slug} className="flex">
            <Link viewTransition to={`/case-studies/cattlelog/updates/${u.slug}`} className="mat on-cream group w-full px-5 py-4 text-night">
              <span className="block font-bold group-hover:underline">{u.title}</span>
              <span className="mt-1 block text-[0.95rem] leading-snug">{u.dek}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** One leg of the route: a stop on the altimeter and an anchor target. */
function Section({ leg, alt, children }: { leg: Leg; alt: number; children: ReactNode }) {
  // Waypoint legs repeat the profile: a dashed contour across the band, the
  // diamond marker and the larger heading. Minor stops get a tick and a step down.
  const major = Boolean(leg.waypoint)
  return (
    <section
      id={leg.id}
      data-alt={alt}
      tabIndex={-1}
      aria-labelledby={`${leg.id}-h`}
      className={`cs-stop outline-none lg:grid lg:grid-cols-12 lg:gap-x-10 ${major ? 'border-t border-dashed border-cream/30 pt-10 md:pt-12' : ''}`}
    >
      {/* At lg the heading and its altitude stand in the margin and stay with the section. */}
      <div className="lg:sticky lg:top-8 lg:col-span-4 lg:self-start lg:pr-4">
        <h2
          id={`${leg.id}-h`}
          className={`max-w-[34rem] font-bold leading-[1.2] tracking-[-0.01em] text-cream ${major ? 'text-[1.5rem] md:text-[1.875rem]' : 'text-xl md:text-[1.5rem]'}`}
        >
          {leg.label}
        </h2>
        <p className="tabnum mt-2.5 flex items-center gap-2.5 text-[0.8rem] font-medium text-mist">
          {major ? (
            <span className="h-2 w-2 rotate-45 bg-sand" aria-hidden="true" />
          ) : (
            <span className="h-px w-2 bg-mist" aria-hidden="true" />
          )}
          {fmt.format(alt)} m
        </p>
      </div>
      <div className="mt-5 lg:col-span-8 lg:mt-0 [&>*:first-child]:mt-0">{children}</div>
    </section>
  )
}

function buildEmbedSrc(src: string) {
  try {
    const url = new URL(src)
    // Defaults only: a link exported with its own colors keeps them.
    const defaults = { bg: 'transparent', text: '1c2035', empty: 'e0dcd0' }
    for (const [k, v] of Object.entries(defaults)) if (!url.searchParams.has(k)) url.searchParams.set(k, v)
    return url.toString()
  } catch {
    return src
  }
}

/** Mirrors Fimanu's estimateWidgetHeight(rectSize): 196px at the default 12px cell. */
function embedHeight(src: string) {
  let size = 12
  try {
    const n = Number(new URL(src).searchParams.get('size'))
    if (n > 0) size = n
  } catch {
    /* keep default */
  }
  return Math.ceil(7.83 * size + 102)
}

/** The Fimanu embed sleeps on a free host; say so until the frame has loaded. */
function LiveEmbed({ src }: { src: string }) {
  const [loaded, setLoaded] = useState(false)
  const embedSrc = useMemo(() => buildEmbedSrc(src), [src])
  const height = useMemo(() => embedHeight(src), [src])
  return (
    <div
      className="mat on-cream relative mt-6 w-full max-w-[52rem] overflow-hidden"
      style={{ colorScheme: 'only light', height }}
    >
      {!loaded && (
        <p className="absolute inset-0 grid place-items-center px-6 text-center text-[0.95rem] text-action" role="status">
          Waking the widget. It runs on a free host, so this can take a few seconds.
        </p>
      )}
      <iframe
        title="Live Figma activity heatmap"
        src={embedSrc}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        style={{ colorScheme: 'only light' }}
        className={`relative block h-full w-full border-0 bg-transparent transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  )
}

/** Minutes of prose in each view, at 225 words a minute. */
function readMinutes(cs: CaseStudyContent, view: View) {
  const quick = view === 'quick'
  const story = (cs.sections ?? []).flatMap((s) =>
    quick
      ? [s.quick, ...(s.blocks ?? []).filter((b) => b.quick).flatMap((b) => [b.heading, b.quick])]
      : [...(s.paragraphs ?? []), ...(s.list?.items ?? []), ...(s.after ?? []), ...(s.blocks ?? []).flatMap((b) => [b.heading, ...(b.paragraphs ?? []), ...(b.list?.items ?? []), ...(b.after ?? [])])],
  )
  const text = [
    cs.lede ?? cs.executiveSummary,
    ...(cs.facts ?? []).flat(),
    ...(quick && cs.quickProblem ? [cs.quickProblem] : (cs.problemSpace ?? [])),
    ...story,
    ...cs.validation.map((v) => (typeof v === 'string' ? v : v.body)),
    cs.resultsNote,
    ...(cs.lessons?.items ?? []).flatMap((l) => (quick ? [l.title, l.rule] : [l.title, l.body, l.rule])),
    ...(quick ? [] : [cs.lessons?.intro, cs.lessons?.outro, cs.roadmap]),
  ]
  return Math.max(1, Math.round(text.filter(Boolean).join(' ').split(/\s+/).length / 225))
}

const VIEWS: [View, string][] = [
  ['quick', 'Quick read'],
  ['full', 'Full story'],
]

/**
 * How far down the trail to read. One route, drawn like the profile above it:
 * the quick read stops at the first marker, the full story goes to the end.
 * The stretch you are reading is solid sand, the rest stays dashed.
 */
function TrailLength({ cs, view }: { cs: CaseStudyContent; view: View }) {
  const navigate = useNavigate()
  const { search, hash } = useLocation()
  const pick = (next: View) => {
    const params = new URLSearchParams(search)
    params.set('view', next)
    navigate({ search: params.toString(), hash }, { replace: true, preventScrollReset: true })
  }
  return (
    <div role="group" aria-label="Case study length" className="relative flex max-w-[27rem]">
      {VIEWS.map(([id, label]) => {
        const on = view === id
        return (
          <button
            key={id}
            type="button"
            aria-pressed={on}
            onClick={() => pick(id)}
            data-track="case_study_view_changed"
            data-track-label={id}
            className={`group relative flex min-h-14 flex-1 items-start justify-end gap-2 focus-visible:!outline-offset-0 whitespace-nowrap pt-2 text-[0.75rem] font-bold uppercase tracking-[0.14em] ${on ? 'text-cream' : 'text-mist hover:text-white'}`}
          >
            <span className={on ? '' : 'underline decoration-1 underline-offset-[0.4em]'}>{label}</span>
            <span className="tabnum font-medium normal-case tracking-normal">{readMinutes(cs, id)} min</span>
            <span
              className={`absolute bottom-[9px] right-0 z-10 h-2.5 w-2.5 rotate-45 border-2 ${on ? 'border-sand bg-sand' : 'border-cream bg-peri-deep group-hover:bg-cream'}`}
              aria-hidden="true"
            />
          </button>
        )
      })}
      <svg className="pointer-events-none absolute inset-x-0 bottom-[13px] h-[3px] w-full overflow-visible" aria-hidden="true">
        <line x1="0" y1="1.5" x2="100%" y2="1.5" stroke="#eeebe2" strokeOpacity="0.6" strokeWidth="1.5" strokeDasharray="2 7" />
      </svg>
      <span
        className={`pointer-events-none absolute bottom-[13px] left-0 h-[3px] w-full origin-left bg-sand transition-transform duration-[600ms] ease-out motion-reduce:transition-none ${view === 'full' ? 'scale-x-100' : 'scale-x-50'}`}
        aria-hidden="true"
      />
    </div>
  )
}

const BAND_CLASS: Record<Band, string> = {
  alpine: 'z-10 bg-peri-deep',
  treeline: 'z-20 bg-ground',
  lake: 'z-30 bg-ground-deep',
  camp: 'z-[35] bg-[#262a48]',
  valley: 'z-40 bg-night',
}
const EDGE: Record<Exclude<Band, 'alpine'>, 'treeline' | 'shore' | 'camp' | 'valley'> = {
  treeline: 'treeline',
  lake: 'shore',
  camp: 'camp',
  valley: 'valley',
}

export default function CaseStudyPage() {
  const { slug } = useParams<{ slug: string }>()
  const { hash } = useLocation()
  const view = useView()
  const quick = view === 'quick'
  const index = PROJECTS.findIndex((p) => p.id === slug)
  const project = PROJECTS[index]
  const cs = project?.caseStudy
  const top = campAlt(Math.max(0, index))

  // Every image shown in the story; Screens only lists the rest.
  const hero = cs?.images?.[0]
  const screens = useMemo(() => {
    if (!cs?.images) return []
    const shown = new Set([hero?.src, ...(cs.sections ?? []).flatMap((s) => (s.blocks ?? []).map((b) => b.image?.src))])
    return cs.images.filter((img) => !shown.has(img.src))
  }, [cs, hero])

  const legs = useMemo<Leg[]>(() => {
    if (!cs) return []
    const story = (cs.sections ?? []).filter((s) => !quick || s.quick || s.blocks?.some((b) => b.quick))
    const out: Leg[] = []
    // The quick read leads with proof.
    if (quick) out.push({ id: 'results', label: 'Results', band: 'alpine', waypoint: true })
    if (cs.problemSpace?.length) out.push({ id: 'problem', label: 'The Problem', short: 'Problem', band: 'alpine', waypoint: true })
    story.forEach((s, i) =>
      out.push({ id: s.id, label: s.title, short: s.nav, band: 'treeline', waypoint: Boolean(s.blocks?.length) || (i === 0 && !cs.problemSpace?.length) }),
    )
    if (!quick && cs.systemArchitecture?.length) out.push({ id: 'built', label: 'How it works', band: 'treeline' })
    if (!quick) out.push({ id: 'results', label: 'Results', band: 'lake', waypoint: true })
    if (!quick && cs.figmaActivityEmbedUrl) out.push({ id: 'live', label: 'Live activity', short: 'Live', band: 'lake' })
    if (cs.lessons) out.push({ id: 'lessons', label: 'What I learned', short: 'Learned', band: 'camp', waypoint: true })
    if (!quick && cs.roadmap) out.push({ id: 'roadmap', label: "What's next", band: 'camp' })
    if (screens.length) out.push({ id: 'screens', label: 'Screens', band: 'valley' })
    out.push({ id: 'next', label: 'Next ascent', band: 'valley' })
    return out
  }, [cs, screens, quick])

  // The route steps down evenly from the camp to the valley floor.
  const altOf = useMemo(() => {
    const m = new Map<string, number>()
    legs.forEach((l, i) => m.set(l.id, round10(top - ((i + 1) * (top - VALLEY_ALT)) / legs.length)))
    return m
  }, [legs, top])

  const stops = useMemo<Stop[]>(
    () => [{ id: 'top', label: 'Camp', alt: top }, ...legs.map((l) => ({ id: l.id, label: l.label, short: l.short, alt: altOf.get(l.id)! }))],
    [legs, altOf, top],
  )
  const waypoints = useMemo<Waypoint[]>(
    () => legs.filter((l) => l.waypoint).map((l) => ({ id: l.id, label: l.label, short: l.short, alt: altOf.get(l.id)! })),
    [legs, altOf],
  )

  useEffect(() => {
    if (!project) return
    document.title = `${project.title} — Jason Jiayu Zhang`
    const el = hash ? document.getElementById(hash.slice(1)) : null
    if (el) {
      el.scrollIntoView()
      el.focus({ preventScroll: true })
    } else window.scrollTo(0, 0)
  }, [project, hash])

  if (!project || !cs) return <NotFoundPage />

  const next = PROJECTS[(index + 1) % PROJECTS.length]
  const prev = PROJECTS[(index - 1 + PROJECTS.length) % PROJECTS.length]
  const lede = cs.lede ?? cs.glance?.impact ?? cs.executiveSummary
  const long = project.slug.length > 9
  // Carried to the next case study so a copied address keeps the length.
  const search = quick ? '' : '?view=full'
  const legsIn = (band: Band) => legs.filter((l) => l.band === band)

  const facts: [string, string | undefined][] = [
    ['Role', project.role],
    ['When', project.timeline],
    ['Team', project.team],
    ['Built with', project.tools.join(', ')],
  ]

  const renderLeg = (leg: Leg): ReactNode => {
    const alt = altOf.get(leg.id)!
    const story = cs.sections?.find((s) => s.id === leg.id)
    if (story)
      return (
        <Section key={leg.id} leg={leg} alt={alt}>
          {quick ? (
            <Prose paragraphs={story.quick ? [story.quick] : undefined} />
          ) : (
            <Prose paragraphs={story.paragraphs} list={story.list} after={story.after} />
          )}
          {story.blocks?.filter((b) => !quick || b.quick).map((b) => (
            <div key={b.heading} className={quick ? 'mt-9' : 'mt-12'}>
              <h3 className="max-w-[34rem] text-[1.125rem] font-bold leading-[1.35] text-cream md:text-xl">{b.heading}</h3>
              {quick ? (
                <Prose paragraphs={[b.quick!]} className="mt-2" />
              ) : (
                <Prose paragraphs={b.paragraphs} list={b.list} after={b.after} className="mt-3" />
              )}
              {!quick && b.callouts && <Callouts items={b.callouts} />}
              {b.image && (
                <div className="mt-7 max-w-[52rem]">
                  <Screen image={b.image} />
                </div>
              )}
              {b.update && <UpdateLink slug={b.update} />}
            </div>
          ))}
          {story.moreUpdates && <MoreUpdates slugs={story.moreUpdates} />}
        </Section>
      )

    switch (leg.id) {
      case 'problem':
        return (
          <Section key={leg.id} leg={leg} alt={alt}>
            <Prose paragraphs={quick && cs.quickProblem ? [cs.quickProblem] : cs.problemSpace} />
            {!quick && cs.problemCallouts && <Callouts items={cs.problemCallouts} />}
          </Section>
        )
      case 'built':
        return (
          <Section key={leg.id} leg={leg} alt={alt}>
            <Prose paragraphs={cs.systemArchitecture} />
          </Section>
        )
      case 'results':
        return (
          <Section key={leg.id} leg={leg} alt={alt}>
            <ul className="mt-2 max-w-[52rem] border-t border-mist/20">
              {cs.validation.map((v) => {
                const line = typeof v === 'string' ? { figure: '', body: v } : v
                return (
                  <li key={line.body} className="grid gap-x-8 gap-y-2 border-b border-mist/20 py-6 md:grid-cols-[11rem_minmax(0,1fr)] md:items-baseline">
                    {line.figure ? (
                      <span className="tabnum text-[2.6rem] font-black leading-none tracking-[-0.03em] text-sand">
                        {line.figure}
                      </span>
                    ) : (
                      <span className="hidden md:block" aria-hidden="true" />
                    )}
                    <p className="max-w-[34rem] text-[1.0625rem] leading-[1.6] text-paper">{line.body}</p>
                  </li>
                )
              })}
            </ul>
            {cs.resultsNote && <p className="mt-5 max-w-[34rem] text-sm leading-relaxed text-mist">{cs.resultsNote}</p>}
            {!quick && cs.analyticsEmbedUrl && (
              <figure className="mt-10 max-w-[52rem]">
                <div className="mat on-cream relative h-[400px] w-full overflow-hidden bg-white" style={{ colorScheme: 'only light' }}>
                  <iframe
                    title="Cattlelog unique users over all time (PostHog)"
                    src={cs.analyticsEmbedUrl}
                    loading="lazy"
                    allowFullScreen
                    sandbox="allow-scripts allow-same-origin allow-popups"
                    className="block h-full w-full border-0"
                  />
                </div>
                {cs.analyticsEmbedNote && (
                  <figcaption className="mt-3 text-sm leading-relaxed text-mist">{cs.analyticsEmbedNote}</figcaption>
                )}
              </figure>
            )}
          </Section>
        )
      case 'live':
        return (
          <Section key={leg.id} leg={leg} alt={alt}>
            <p className="cs-prose mt-4 text-paper">
              <InlineText
                text={
                  cs.liveActivityNote ??
                  'The public embed widget, running against real Figma files. It loads from a free host, so it can take a few seconds to wake.'
                }
              />
            </p>
            <LiveEmbed key={cs.figmaActivityEmbedUrl} src={cs.figmaActivityEmbedUrl!} />
            <a
              href={cs.figmaActivityEmbedUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-[0.95rem] font-bold text-cream underline decoration-1 underline-offset-[0.4em] hover:text-white"
            >
              Open the widget in its own tab <Arrow up className="h-4 w-4" />
            </a>
          </Section>
        )
      case 'lessons':
        return (
          <Section key={leg.id} leg={leg} alt={alt}>
            {!quick && cs.lessons!.intro && <Prose paragraphs={[cs.lessons!.intro]} />}
            <ol className={quick ? 'mt-2 space-y-7' : 'mt-10 space-y-12'}>
              {cs.lessons!.items.map((l) => (
                <li key={l.title}>
                  <h3 className="max-w-[34rem] text-[1.125rem] font-bold leading-[1.35] text-cream md:text-xl">{l.title}</h3>
                  <p className="cs-prose mt-2 text-paper">{quick ? (l.rule ?? l.body) : l.body}</p>
                  {!quick && l.rule && (
                    <p className="mat on-cream mt-5 max-w-[34rem] px-5 py-4 text-[0.95rem] leading-snug text-night">
                      <strong className="font-bold">The rule now: </strong>
                      {l.rule}
                    </p>
                  )}
                </li>
              ))}
            </ol>
            {!quick && cs.lessons!.outro && <Prose paragraphs={[cs.lessons!.outro]} className="mt-10" />}
          </Section>
        )
      case 'roadmap':
        return (
          <Section key={leg.id} leg={leg} alt={alt}>
            <p className="mat on-cream mt-4 max-w-[34rem] px-5 py-4 text-[0.95rem] leading-snug text-night">
              <strong className="font-bold">Next up: </strong>
              {cs.roadmap}
            </p>
          </Section>
        )
      case 'screens':
        return (
          <Section key={leg.id} leg={leg} alt={alt}>
            <div className="mt-7 grid gap-6 md:grid-cols-2">
              {screens.map((img) => (
                <Screen key={img.src} image={img} />
              ))}
            </div>
          </Section>
        )
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-night">
      <Altimeter stops={stops} top={top} fallbackId="top" homeLink back={{ to: '/#work', label: 'Ascents' }} />

      <header id="top" data-alt={top} tabIndex={-1} className="relative overflow-clip bg-peri text-night outline-none">
        <CampPeak seed={7 + index * 4} className="pointer-events-none absolute bottom-0 right-0 hidden h-full w-auto xl:block" />
        <Foothills
          seed={7 + index * 4}
          className="pointer-events-none absolute bottom-0 right-0 hidden h-[calc(clamp(110px,18vw,250px)+56px)] w-[52%] xl:block"
        />
        <div className="band-inner relative pb-[calc(clamp(110px,18vw,250px)+28px)] pt-28 lg:pt-[8svh]">
          <h1
            className={`wordmark !text-night ${long ? 'text-[clamp(3rem,7vw,6.25rem)]' : 'text-[clamp(3.4rem,8.4vw,8.5rem)]'} !leading-[0.86]`}
          >
            {project.slug}
          </h1>
          <p className="mt-4 max-w-[26ch] text-[clamp(1.35rem,2.2vw,1.9rem)] font-bold leading-[1.15] tracking-[-0.015em]">{project.subtitle}</p>
          <dl className="mt-7 grid max-w-[40rem] gap-x-10 gap-y-4 text-[0.95rem] sm:grid-cols-2">
            {facts
              .filter(([, v]) => v)
              .map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[0.75rem] font-bold uppercase tracking-[0.14em]">{k}</dt>
                  <dd className={`mt-1 ${k === 'When' ? 'tabnum' : ''}`}>{v}</dd>
                </div>
              ))}
          </dl>
          <div className="mt-7 flex flex-wrap gap-3">
            {project.url && (
              <a
                href={project.url}
                target="_blank"
                rel="noopener"
                className="mat on-cream inline-flex min-h-11 items-center gap-2 px-5 text-[0.75rem] font-bold uppercase tracking-[0.14em] text-action transition-colors hover:bg-white"
              >
                Visit {project.title} <Arrow up className="h-4 w-4" />
              </a>
            )}
            {project.id === 'cattlelog' && (
              <Link
                viewTransition
                to="/case-studies/cattlelog/updates"
                className="mat on-cream inline-flex min-h-11 items-center gap-2 px-5 text-[0.75rem] font-bold uppercase tracking-[0.14em] text-action transition-colors hover:bg-white"
              >
                Design updates <Arrow up className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="outline-none">
        <div className={`relative ${BAND_CLASS.alpine}`}>
          <RouteProfile waypoints={waypoints} seed={7 + index * 4} />
          <div className="band-inner pb-32 pt-2 md:pb-48 md:pt-6">
            <div className="mb-6 mt-8 md:mb-12 md:mt-0">
              <TrailLength cs={cs} view={view} />
            </div>
            <div className="mb-8 md:hidden">
              <RouteList waypoints={waypoints} />
            </div>
            <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-x-10">
              <div className="lg:col-span-5">
                <p className="text-[clamp(1.2rem,1.7vw,1.45rem)] font-medium leading-[1.45] text-cream">{lede}</p>
                {cs.facts && (
                  <dl className="mt-8 space-y-5">
                    {cs.facts.map(([k, v]) => (
                      <div key={k}>
                        <dt className="font-bold text-cream">{k}</dt>
                        <dd className="mt-1 text-paper">{v}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
              {hero && (
                <div className="lg:col-span-7">
                  <Screen image={hero} eager caption={false} />
                </div>
              )}
            </div>
            {legsIn('alpine').length > 0 && <div className="mt-24 space-y-24 md:mt-32 md:space-y-28">{legsIn('alpine').map(renderLeg)}</div>}
          </div>
        </div>

        {(['treeline', 'lake', 'camp', 'valley'] as const).map((band) => {
          const inBand = legsIn(band)
          if (!inBand.length) return null
          return (
            <div key={band} className={`relative ${BAND_CLASS[band]}`}>
              <Edge kind={EDGE[band]} />
              <div className={`band-inner ${band === 'valley' ? 'pt-16 md:pt-24' : 'pb-32 pt-10 md:pb-48 md:pt-16'}`}>
                <div className="space-y-24 md:space-y-28">
                  {inBand.map((leg) =>
                    leg.id === 'next' ? (
                      <section key="next" id="next" data-alt={altOf.get('next')} tabIndex={-1} aria-labelledby="next-h" className="cs-stop outline-none">
                        <h2 id="next-h" className={`wordmark !text-sand ${next.slug.length > 9 ? 'text-[clamp(2.8rem,8vw,6rem)]' : 'text-[clamp(3.6rem,11vw,8.5rem)]'}`}>
                          <Link to={{ pathname: `/case-studies/${next.id}`, search }} className="inline-flex items-baseline gap-[0.15em] transition-colors hover:!text-cream">
                            <span className="sr-only-x">Next ascent: </span>
                            {next.slug}
                            <Arrow className="h-[0.42em] w-[0.42em] shrink-0" />
                          </Link>
                        </h2>
                        <p className="mt-5 max-w-[40ch] text-lg text-mist">
                          Next ascent, camp at {fmt.format(campAlt((index + 1) % PROJECTS.length))} m. {next.subtitle}.
                        </p>
                        <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-2">
                          {quick && (
                            <Link
                              to="?view=full"
                              data-track="case_study_view_changed"
                              data-track-label="full"
                              className="inline-flex min-h-11 items-center text-[0.95rem] font-bold text-cream underline decoration-1 underline-offset-[0.4em] hover:text-white"
                            >
                              Read the full {project.title} story
                            </Link>
                          )}
                          <Link
                            to={{ pathname: `/case-studies/${prev.id}`, search }}
                            className="inline-flex min-h-11 items-center text-[0.95rem] font-bold text-cream underline decoration-1 underline-offset-[0.4em] hover:text-white"
                          >
                            Back to {prev.title}
                          </Link>
                          <Link
                            to="/#work"
                            className="inline-flex min-h-11 items-center text-[0.95rem] font-bold text-cream underline decoration-1 underline-offset-[0.4em] hover:text-white"
                          >
                            All ascents
                          </Link>
                        </div>
                      </section>
                    ) : (
                      renderLeg(leg)
                    ),
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </main>
      <FloorFooter />
    </div>
  )
}
