import { bin, install } from 'cloudflared'
import { existsSync } from 'fs'
import { spawn } from 'child_process'

/**
 * Abre un túnel gratuito de Cloudflare hacia tu servidor local,
 * dándote un link público con HTTPS real (https://algo.trycloudflare.com).
 * Gratis, pero el link cambia cada vez que el bot se reinicia.
 */
export async function startQuickTunnel(port) {
  console.log('🌩️  Iniciando túnel de Cloudflare (gratis, temporal)...')

  try {
    if (!existsSync(bin)) {
      console.log('⬇️  Descargando cloudflared (solo la primera vez, puede tardar un momento)...')
      await install(bin)
      console.log('✅ cloudflared descargado.')
    }
  } catch (error) {
    console.error('❌ No se pudo descargar cloudflared:', error)
    return null
  }

  const urlRegex = /https:\/\/[a-zA-Z0-9-]+\.trycloudflare\.com/

  return new Promise((resolve) => {
    let resolved = false
    const child = spawn(bin, ['tunnel', '--url', `http://localhost:${port}`])

    const handleOutput = (data) => {
      const text = data.toString()
      const match = text.match(urlRegex)
      if (match && !resolved) {
        resolved = true
        console.log(`\n🔗 Tu web ya tiene HTTPS real en:\n   ${match[0]}\n`)
        console.log('⚠️  Este link cambia si el bot se reinicia. Revisa este log para la versión actual.\n')
        resolve(match[0])
      }
    }

    child.stdout.on('data', handleOutput)
    child.stderr.on('data', handleOutput)

    child.on('error', (error) => {
      console.error('❌ No se pudo lanzar cloudflared:', error)
      if (!resolved) { resolved = true; resolve(null) }
    })

    child.on('exit', (code) => {
      if (!resolved) {
        console.log(`⚠️  cloudflared se cerró solo (código ${code}) antes de dar la URL.`)
        resolved = true
        resolve(null)
      }
    })

    setTimeout(() => {
      if (!resolved) {
        console.log('⚠️  El túnel tardó demasiado. Puede que tu hosting bloquee la salida hacia Cloudflare.')
        resolved = true
        resolve(null)
      }
    }, 30000)
  })
}
