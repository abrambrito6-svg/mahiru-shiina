import express from 'express'
import cors from 'cors'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import { createWebPairing } from './plugins/services/web-pairing.js'
import { startQuickTunnel } from './cloudflare-tunnel.js'

const __dirname = dirname(fileURLToPath(import.meta.url))

const app = express()
app.use(cors())
app.use(express.json())

let publicUrl = null

// Sirve tu página web: pon el archivo navimahiru-vinculacion.html
// dentro de una carpeta "public" en la raíz del proyecto, como index.html
app.use(express.static(join(__dirname, 'public')))

// GET /api/status  -> para el pill "API en línea" de la web
app.get('/api/status', (req, res) => {
  res.json({
    ok: true,
    bot: global.conn?.user?.name || 'Navimahiru',
    subBotsActivos: Array.isArray(global.conns) ? global.conns.length : 0,
    urlPublica: publicUrl
  })
})

// POST /api/vincular  { metodo: "qr"|"code", numero? }
app.post('/api/vincular', async (req, res) => {
  try {
    const { metodo, numero } = req.body || {}
    const resultado = await createWebPairing({ metodo, numero })
    res.json({ ok: true, ...resultado })
  } catch (error) {
    console.error('Error en /api/vincular:', error)
    res.status(error?.status || 500).json({ ok: false, error: error?.message || 'Error desconocido' })
  }
})

const PORT = process.env.PORT || process.env.SERVER_PORT || 3640
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🌐 API de vinculación escuchando en el puerto ${PORT}`)
  startQuickTunnel(PORT).then(url => { publicUrl = url })
})
