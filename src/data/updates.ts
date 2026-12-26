/** Cattlelog design update documents. Bodies are markdown in src/content/updates, loaded on demand. */
export interface DesignUpdate {
  slug: string
  title: string
  date: string
  dek: string
}

export const UPDATES: DesignUpdate[] = [
  { slug: 'write-a-review', title: 'Write a review flow', date: '2026-09-29', dek: 'Turning one long form into four steps.' },
  { slug: 'brand-guidelines', title: 'Rebranding guidelines', date: '2026-06-15', dek: 'A new brand and design system for 2026–2027.' },
  { slug: 'catalog-user-flow', title: 'Course and professor catalog flows', date: '2026-05-16', dek: 'One home for grade data instead of three.' },
  { slug: 'cattleblog', title: 'CattleBlog', date: '2026-04-07', dek: 'A blog for product news and campus guides.' },
  { slug: 'search-bar', title: 'Search bar redesign', date: '2026-02-28', dek: 'Separating course search from professor search.' },
  { slug: 'grade-and-comparison-headers', title: 'Grade and comparison headers', date: '2026-01-09', dek: 'Pointing clicks back to the search bar.' },
  { slug: 'filters-and-header', title: 'Course filters and header', date: '2025-10-23', dek: 'Condensing filters and fixing navigation between features.' },
  { slug: 'landing-page', title: 'Landing page', date: '2025-10-02', dek: 'Putting search and navigation in one column.' },
]

const bodies = import.meta.glob('../content/updates/*.md', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>

export const loadUpdate = (slug: string) => bodies[`../content/updates/${slug}.md`]?.() ?? null
