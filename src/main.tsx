import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { RouterRoot } from './router.tsx'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { Analytics } from '@vercel/analytics/react'
import { isOptedOut, startAnalytics } from './utils/analytics'

startAnalytics()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterRoot />
    <SpeedInsights />
    {/* Cookieless too; adds visitor country, which cookieless PostHog drops. */}
    <Analytics beforeSend={(e) => (isOptedOut() ? null : e)} />
  </StrictMode>,
)
