/** Cattlelog design update documents. Bodies are markdown in src/content/updates, loaded on demand. */
export interface DesignUpdate {
  slug: string
  title: string
  date: string
  dek: string
}

export const UPDATES: DesignUpdate[] = [
  { slug: 'catalog-user-flow', title: 'Course and professor catalog flows', date: '2026-05-16', dek: 'One home for grade data instead of three.' },
  { slug: 'grade-and-comparison-headers', title: 'Grade and comparison headers', date: '2026-01-09', dek: 'Pointing clicks back to the search bar.' },
  { slug: 'filters-and-header', title: 'Course filters and header', date: '2025-10-23', dek: 'Condensing filters and fixing navigation between features.' },
  { slug: 'landing-page', title: 'Landing page', date: '2025-10-02', dek: 'Putting search and navigation in one column.' },
]

const bodies = import.meta.glob('../content/updates/*.md', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>

export const loadUpdate = (slug: string) => bodies[`../content/updates/${slug}.md`]?.() ?? null
