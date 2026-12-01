import { readFile } from 'node:fs/promises'
import { relative, resolve } from 'node:path'
import { defineConfig, loadEnv, type Connect, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { parseNote } from './src/data/noteParse'

const DATA_DIR = resolve(__dirname, 'src/data')

// `note.md?meta` resolves to just that note's metadata (title, date, ornament,
// reading time), parsed at build time. The app lists notes from these, so the
// story text itself stays out of the main bundle.
function notesMeta(): Plugin {
  return {
    name: 'notes-meta',
    enforce: 'pre',
    async load(id) {
      if (!id.endsWith('.md?meta')) return
      const file = id.slice(0, -'?meta'.length)
      this.addWatchFile(file)
      const raw = await readFile(file, 'utf8')
      // Keyed the way src/data/notes.ts globs, so a note's metadata finds its body.
      const meta = parseNote(relative(DATA_DIR, file).split('\\').join('/'), raw)
      return `export default ${JSON.stringify(meta)}`
    },
  }
}

// Vite doesn't resolve index.html for directories in public/, so without this
// the SPA fallback serves the portfolio at /genre-guide.
const serveGenreGuide: Connect.NextHandleFunction = (req, _res, next) => {
  req.url = req.url?.replace(/^\/genre-guide\/?(?=\?|$)/, '/genre-guide/index.html')
  next()
}

const genreGuide: Plugin = {
  name: 'genre-guide',
  configureServer: (server) => {
    server.middlewares.use(serveGenreGuide)
  },
  configurePreviewServer: (server) => {
    server.middlewares.use(serveGenreGuide)
  },
}

// Vercel runs api/ in production; this answers the same route under `vite dev`,
// with the SPOTIFY_ values from .env.local (server side only, never bundled).
const rotationApi: Plugin = {
  name: 'rotation-api',
  configureServer(server) {
    Object.assign(process.env, loadEnv(server.config.mode, server.config.root, 'SPOTIFY_'))
    server.middlewares.use('/api/rotation', async (_req, res, next) => {
      try {
        const { GET } = (await server.ssrLoadModule('/api/rotation.ts')) as { GET: () => Promise<Response> }
        const reply = await GET()
        res.statusCode = reply.status
        res.setHeader('Content-Type', 'application/json')
        res.end(await reply.text())
      } catch (err) {
        next(err)
      }
    })
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [notesMeta(), genreGuide, rotationApi, react()],
})
