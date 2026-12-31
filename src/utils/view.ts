import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'

/**
 * Case studies come in two lengths from one set of content: "quick" for
 * scanning (the default) and "full" for reading. ?view=full on any link you
 * send, home page included, opens every case study in full for that visit.
 */
export type View = 'quick' | 'full'

const parse = (value: string | null): View | null => (value === 'full' || value === 'quick' ? value : null)

// Held in memory only, like ?ref=, so nothing is stored in the browser.
let remembered: View = parse(new URLSearchParams(location.search).get('view')) ?? 'quick'

export const currentView = () => remembered

export function useView(): View {
  const [params] = useSearchParams()
  const view = parse(params.get('view')) ?? remembered
  useEffect(() => {
    remembered = view
  }, [view])
  return view
}
