import { useEffect, useState } from 'react'
import { ROTATIONS, type RotationEntry } from '../data/about'

// Kana means Japanese; Han on its own is read as Chinese.
const langOf = (s: string) => (/[぀-ヿ]/.test(s) ? 'ja' : /[一-鿿]/.test(s) ? 'zh-Hans' : undefined)

// Opens on the hand-kept list and swaps in live Spotify plays if they arrive.
export default function Tracklist() {
  const [live, setLive] = useState<RotationEntry[] | null>(null)

  useEffect(() => {
    const ctrl = new AbortController()
    fetch('/api/rotation', { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { tracks?: RotationEntry[] } | null) => {
        if (d?.tracks?.length) setLive(d.tracks)
      })
      .catch(() => {}) // keep the hand-kept list
    return () => ctrl.abort()
  }, [])

  return (
    <div>
      <ol className="mat on-cream grid gap-x-12 px-5 py-2 md:px-6 lg:grid-flow-col lg:grid-cols-2 lg:grid-rows-4">
        {(live ?? ROTATIONS).map((r, i) => (
          <li
            key={`${r.artist}-${r.note}`}
            lang={langOf(r.artist + r.note)}
            className="grid grid-cols-[1.75rem_minmax(0,1fr)] items-center gap-x-2 border-t border-action/15 py-2 first:border-t-0 sm:grid-cols-[1.75rem_minmax(0,1fr)_minmax(0,12rem)] sm:gap-x-4 lg:[&:nth-child(4n+1)]:border-t-0"
          >
            <span className="tabnum text-[0.75rem] font-medium text-peri-deep">{String(i + 1).padStart(2, '0')}</span>
            <span className="flex min-h-11 min-w-0 items-center font-bold leading-snug text-action" title={r.note}>
              {r.url ? (
                <a href={r.url} target="_blank" rel="noreferrer" className="flex min-h-11 min-w-0 items-center decoration-1 underline-offset-[0.3em] hover:underline focus-visible:underline">
                  <span className="truncate">{r.note}</span>
                </a>
              ) : (
                <span className="truncate">{r.note}</span>
              )}
            </span>
            <span className="col-start-2 truncate text-sm leading-snug text-peri-deep sm:col-start-auto sm:text-right" title={r.artist}>
              {r.artist}
            </span>
          </li>
        ))}
      </ol>
      {/* Space is held from the start so the swap doesn't move the page. */}
      <p className="mt-4 min-h-6 text-sm text-mist">{live && 'Most played in the last four weeks, from Spotify.'}</p>
    </div>
  )
}
