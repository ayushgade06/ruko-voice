import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/** Serves api/analyze.ts during `npm run dev`, the same file Vercel deploys as a function. */
function devApi(env: Record<string, string>): Plugin {
  return {
    name: 'ruko-dev-api',
    configureServer(server) {
      Object.assign(process.env, env)
      server.middlewares.use('/api/analyze', async (req, res) => {
        const mod = await server.ssrLoadModule('/api/analyze.ts')
        let body = ''
        for await (const chunk of req) body += chunk
        const request = new Request('http://localhost/api/analyze', {
          method: req.method,
          headers: { 'content-type': 'application/json' },
          body: req.method === 'POST' ? body : undefined,
        })
        const response: Response = req.method === 'POST' ? await mod.POST(request) : mod.GET()
        res.statusCode = response.status
        res.setHeader('content-type', 'application/json')
        res.end(await response.text())
      })
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), devApi(loadEnv(mode, process.cwd(), ['ANTHROPIC_', 'RUKO_']))],
}))
