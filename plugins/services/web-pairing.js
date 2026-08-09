import fs from 'fs'
import path from 'path'
import qrcode from 'qrcode'
import pino from 'pino'
import { useOptimizedAuthState } from '../library/sqliteAuthState.js'
import { makeWASocket } from '../library/simple.js'
import { getStandardBrowserProfile, alignSocketTelemetry } from '../core/socket-telemetry.js'
import { RubyJadiBot } from './jadibots/jadibot-serbot.js'

// Tiempo máximo esperando que el usuario escanee/ingrese el código
const WEB_PAIRING_TTL_MS = 45000
// Códigos de cierre que SÍ significan "fallo real, no reintentar"
// (401/403/405 = credenciales rechazadas, loggedOut = deslogueado)
const FATAL_CLOSE_CODES = new Set([401, 403, 405, 428])
const MAX_RECONNECTS = 5

function cleanPhone(value = '') {
  return String(value || '').replace(/\D/g, '')
}

/**
 * Crea una sesión temporal de Baileys SOLO para obtener un QR o un código
 * de 8 dígitos desde la web (sin pasar por un chat de WhatsApp).
 * Cuando el usuario termina de vincular, entrega la sesión ya conectada
 * al sistema normal de Sub-Bots (RubyJadiBot) para que funcione igual
 * que los que se crean con el comando #serbot.
 */
export async function createWebPairing({ metodo, numero }) {
  const { makeCacheableSignalKeyStore, fetchLatestBaileysVersion } = await import('@whiskeysockets/baileys')
  const method = metodo === 'code' ? 'code' : 'qr'
  const phone = cleanPhone(numero)

  if (method === 'code' && !(phone.length >= 8 && phone.length <= 15)) {
    throw Object.assign(new Error('Número inválido. Escríbelo con código de país, ej: 521999...'), { status: 400 })
  }
  if (!global.rutaJadiBot) {
    throw Object.assign(new Error('El bot aún no terminó de iniciar. Intenta en unos segundos.'), { status: 503 })
  }

  const sessionId = `web-${Date.now()}-${Math.floor(Math.random() * 1000)}`
  const sessionPath = path.join(global.rutaJadiBot, sessionId)
  await fs.promises.mkdir(sessionPath, { recursive: true })

  const { state, saveCreds } = await useOptimizedAuthState(sessionPath, {
    dbName: 'auth.db',
    cleanOldFiles: true,
    sessionId
  })

  return new Promise((resolve, reject) => {
    let settled = false
    let pairingRequested = false
    let reconnects = 0

    const cleanupOnFail = async () => {
      try { await fs.promises.rm(sessionPath, { recursive: true, force: true }) } catch {}
    }

    const failTimer = setTimeout(async () => {
      if (settled) return
      settled = true
      console.log(`⌛ [web-pairing:${sessionId}] tiempo agotado sin conectar`)
      await cleanupOnFail()
      reject(Object.assign(new Error('Tiempo de espera agotado, intenta de nuevo.'), { status: 408 }))
    }, WEB_PAIRING_TTL_MS + 15000)
    failTimer.unref?.()

    const connectSocket = async () => {
      const { version } = await fetchLatestBaileysVersion()
      let connectionOptions = {
        logger: pino({ level: 'fatal' }),
        printQRInTerminal: false,
        auth: { creds: state.creds, keys: makeCacheableSignalKeyStore(state.keys, pino({ level: 'silent' })) },
        browser: getStandardBrowserProfile(),
        version,
        markOnlineOnConnect: false,
        syncFullHistory: false,
        shouldSyncHistoryMessage: () => false
      }
      connectionOptions = alignSocketTelemetry(connectionOptions, { version })

      const sock = await makeWASocket(connectionOptions)
      sock.ev.on('creds.update', saveCreds)
      console.log(`🔗 [web-pairing:${sessionId}] socket creado (intento ${reconnects + 1})`)

      sock.ev.on('connection.update', async (update) => {
        const { connection, qr, lastDisconnect } = update
        const closeCode = lastDisconnect?.error?.output?.statusCode
        console.log(`📡 [web-pairing:${sessionId}] connection.update ->`, {
          connection,
          tieneQr: !!qr,
          motivoCierre: closeCode || lastDisconnect?.error?.message
        })

        if (method === 'qr' && qr && !settled) {
          settled = true
          clearTimeout(failTimer)
          try {
            const qrDataUrl = await qrcode.toDataURL(qr, { scale: 8 })
            console.log(`✅ [web-pairing:${sessionId}] QR generado, esperando escaneo`)
            resolve({ tipo: 'qr', qr: qrDataUrl })
          } catch (error) {
            console.error(`❌ [web-pairing:${sessionId}] error generando imagen QR:`, error)
            await cleanupOnFail()
            reject(error)
          }
          return
        }

        if (method === 'code' && qr && !pairingRequested) {
          pairingRequested = true
          try {
            const rawCode = await sock.requestPairingCode(phone, 'NAVIMHRU')
            settled = true
            clearTimeout(failTimer)
            console.log(`✅ [web-pairing:${sessionId}] código generado: ${rawCode}, esperando que lo ingrese en WhatsApp`)
            resolve({ tipo: 'code', codigo: rawCode })
          } catch (error) {
            console.error(`❌ [web-pairing:${sessionId}] WhatsApp rechazó requestPairingCode:`, error)
            await cleanupOnFail()
            reject(Object.assign(new Error(`WhatsApp rechazó el número: ${error?.message || error}`), { status: 502 }))
          }
          return
        }

        if (connection === 'open') {
          console.log(`🟢 [web-pairing:${sessionId}] ¡conectado! activando como Sub-Bot permanente`)
          try { sock.ev.removeAllListeners() } catch {}
          try { sock.ws?.close?.() } catch {}
          setTimeout(() => {
            RubyJadiBot({
              pathRubyJadiBot: sessionPath,
              m: null,
              conn: global.conn,
              args: '',
              usedPrefix: '/',
              command: 'serbot',
              startupLoad: true
            }).catch(error => console.error(`❌ [web-pairing:${sessionId}] error activando Sub-Bot:`, error))
          }, 1500)
          return
        }

        if (connection === 'close') {
          // 515 (restartRequired) es NORMAL tras aceptar un código/QR:
          // WhatsApp pide reconectar una vez más con las mismas credenciales.
          const isFatal = FATAL_CLOSE_CODES.has(Number(closeCode))
          const alreadyPaired = pairingRequested || !!state.creds?.registered

          if (!isFatal && alreadyPaired && reconnects < MAX_RECONNECTS) {
            reconnects += 1
            console.log(`🔁 [web-pairing:${sessionId}] cierre ${closeCode}, reconectando (${reconnects}/${MAX_RECONNECTS})...`)
            try { sock.ev.removeAllListeners() } catch {}
            setTimeout(() => connectSocket().catch(err => console.error(`❌ [web-pairing:${sessionId}] error reconectando:`, err)), 1200)
            return
          }

          if (!settled) {
            settled = true
            clearTimeout(failTimer)
            console.log(`🔴 [web-pairing:${sessionId}] conexión cerrada antes de completar. Código: ${closeCode}`)
            await cleanupOnFail()
            reject(new Error('La conexión se cerró antes de completar la vinculación.'))
          } else if (isFatal || reconnects >= MAX_RECONNECTS) {
            console.log(`🔴 [web-pairing:${sessionId}] no se pudo completar tras reconectar. Código: ${closeCode}`)
            await cleanupOnFail()
          }
        }
      })
    }

    connectSocket().catch(async error => {
      console.error(`❌ [web-pairing:${sessionId}] error creando socket:`, error)
      if (!settled) {
        settled = true
        clearTimeout(failTimer)
        await cleanupOnFail()
        reject(error)
      }
    })
  })
}
