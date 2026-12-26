import { useEffect } from 'react'
import { Link, useLoaderData, useParams } from 'react-router-dom'
import Header from '../components/Header'
import { Contact, FloorFooter } from '../descent/Valley'
import Markdown from '../components/Markdown'
import NotFoundPage from './NotFoundPage'
import { formatDate } from '../data/notes'
import { UPDATES } from '../data/updates'

/** One section per `##` heading; anything before the first is filed under Overview. */
function toSections(markdown: string) {
  return markdown
    .split(/^(?=## )/m)
    .filter((part) => part.trim())
    .map((part, i) => {
      const match = part.match(/^## (.*)\r?\n/)
      return { id: `update-${i}`, title: match?.[1] ?? 'Overview', source: match ? part.slice(match[0].length) : part }
    })
}

export default function UpdatePage() {
  const { doc } = useParams<{ doc: string }>()
  const update = UPDATES.find((u) => u.slug === doc)
  const body = useLoaderData() as string | null
  useEffect(() => {
    if (update) document.title = `${update.title} — Design updates — Jason Jiayu Zhang`
  }, [update])
  if (!update) return <NotFoundPage />
  return (
    <div className="min-h-screen">
      <Header label="Design Updates" />
      <main id="main" tabIndex={-1} className="outline-none mx-auto max-w-[1080px] px-5 pt-[7.5rem] md:px-8 md:pt-[9.5rem] lg:px-0">
        <Link viewTransition to="/case-studies/cattlelog/updates" className="text-sm text-mist underline underline-offset-[0.3em] hover:text-cream">
          All design updates
        </Link>
        <article className="mt-6">
          <header>
            <h1 className="max-w-[22ch] text-4xl font-black leading-[1.02] tracking-[-0.03em] text-cream md:text-6xl">{update.title}</h1>
            <p className="mt-5 max-w-[52ch] text-lg text-paper md:text-xl">{update.dek}</p>
            <p className="tabnum mt-5 text-sm text-mist">Cattlelog · {formatDate(update.date)}</p>
          </header>
          <div className="mt-14 space-y-12 md:mt-20 md:space-y-16">
            {toSections(body ?? '').map(({ id, title, source }) => (
              <section
                key={id}
                aria-labelledby={id}
                className="border-t border-dashed border-cream/30 pt-10 md:pt-12 lg:grid lg:grid-cols-12 lg:gap-x-10"
              >
                {/* As in the case study: the heading stands in the margin and stays with its section. */}
                <div className="lg:sticky lg:top-8 lg:col-span-4 lg:self-start lg:pr-4">
                  <h2 id={id} className="text-[1.5rem] font-bold leading-[1.2] tracking-[-0.01em] text-cream md:text-[1.875rem]">
                    {title}
                  </h2>
                </div>
                <div className="mt-5 min-w-0 space-y-4 text-[1.0625rem] leading-[1.7] text-paper lg:col-span-8 lg:mt-0 [&>*]:max-w-[34rem] [&>*:first-child]:!mt-0 [&>figure]:max-w-[52rem] [&>div]:max-w-[52rem]">
                  <Markdown source={source} />
                </div>
              </section>
            ))}
          </div>
        </article>
      </main>
      <div className="mt-40 md:mt-56">
        <Contact />
      </div>
      <FloorFooter />
    </div>
  )
}
