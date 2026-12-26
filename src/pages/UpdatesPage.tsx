import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import Header from '../components/Header'
import { Contact, FloorFooter } from '../descent/Valley'
import { formatDate } from '../data/notes'
import { UPDATES } from '../data/updates'

export default function UpdatesPage() {
  useEffect(() => {
    document.title = 'Cattlelog design updates — Jason Jiayu Zhang'
  }, [])
  return (
    <div className="min-h-screen">
      <Header label="Design Updates" />
      <main id="main" tabIndex={-1} className="outline-none mx-auto max-w-[1080px] px-5 pt-[7.5rem] md:px-8 md:pt-[9.5rem] lg:px-0">
        <Link viewTransition to="/case-studies/cattlelog" className="text-sm text-mist underline underline-offset-[0.3em] hover:text-cream">
          Cattlelog case study
        </Link>
        <h1 className="wordmark mt-6 !text-sand text-[clamp(2.8rem,8vw,6rem)]">Design Updates</h1>
        <p className="mt-5 max-w-[52ch] text-lg text-paper">
          The documents I wrote at AggieWorks to propose and record changes to Cattlelog, edited for spelling and privacy. Research summaries are marked.
        </p>
        <ol className="mt-14 grid gap-4 md:grid-cols-2">
          {UPDATES.map((u) => (
            <li key={u.slug} className="flex">
              <Link
                viewTransition
                to={`/case-studies/cattlelog/updates/${u.slug}`}
                className="studio-piece group flex w-full flex-col justify-between gap-8 bg-cream p-6 text-action md:p-7"
              >
                <span className="tabnum text-sm text-peri-deep">{formatDate(u.date)}</span>
                <span>
                  <span className="block text-2xl font-bold leading-tight decoration-1 underline-offset-[0.3em] group-hover:underline group-focus-visible:underline">
                    {u.title}
                  </span>
                  <span className="mt-2 block text-[0.95rem] leading-snug text-peri-deep">{u.dek}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </main>
      <div className="mt-40 md:mt-56">
        <Contact />
      </div>
      <FloorFooter />
    </div>
  )
}
