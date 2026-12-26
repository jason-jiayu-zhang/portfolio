import { useEffect } from 'react'
import { Link, useLoaderData, useParams } from 'react-router-dom'
import Header from '../components/Header'
import { Contact, FloorFooter } from '../descent/Valley'
import Markdown from '../components/Markdown'
import NotFoundPage from './NotFoundPage'
import { formatDate } from '../data/notes'
import { UPDATES } from '../data/updates'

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
          <div className="mt-12 max-w-[68ch] space-y-5 text-[1.0625rem] leading-[1.75] text-paper md:text-lg">
            <Markdown source={body ?? ''} />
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
