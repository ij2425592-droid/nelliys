import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { handleReservation } from './api/reservation.js'

/**
 * Reservation API for local dev and `vite preview`.
 * On Vercel the same logic runs as a serverless function in api/reservation.js.
 */
function reservationApi() {
  const mount = (server) => {
    server.middlewares.use('/api/reservation', async (req, res) => {
      if (req.method !== 'POST') {
        res.statusCode = 405
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ ok: false, error: 'Method not allowed' }))
        return
      }
      let raw = ''
      for await (const chunk of req) raw += chunk
      let payload
      try {
        payload = JSON.parse(raw || '{}')
      } catch {
        res.statusCode = 400
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ ok: false, error: 'Invalid JSON' }))
        return
      }
      const ip =
        (req.headers['x-forwarded-for'] || '').split(',')[0].trim() ||
        req.socket?.remoteAddress ||
        'local'
      const { status, body } = await handleReservation(payload, ip)
      res.statusCode = status
      res.setHeader('Content-Type', 'application/json')
      res.end(JSON.stringify(body))
    })
  }
  return {
    name: 'reservation-api',
    configureServer: mount,
    configurePreviewServer: mount,
  }
}

export default defineConfig({
  plugins: [react(), reservationApi()],
  // The Arena preview proxies through a per-port hostname; Vite 6 blocks
  // unknown hosts by default (CVE mitigation), so allow them in dev/preview.
  server: { allowedHosts: true },
  preview: { allowedHosts: true },
  test: {
    environment: 'jsdom',
    globals: true,
    css: true,
    setupFiles: './src/test/setup.js',
  },
})
