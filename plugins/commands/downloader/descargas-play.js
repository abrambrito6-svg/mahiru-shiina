import { prepareWAMessageMedia, generateWAMessageFromContent, proto } from '@whiskeysockets/baileys'
import axios from '../../library/http.js'

const SEARCH_API = 'https://luxinfinity.vercel.app/api/search/youtube?query=[PARAMETRO]&limit=10'
const AUDIO_API = 'https://api.lempi.lat/dl/yta'
const VIDEO_API = 'https://api.lempi.lat/dl/ytv'
const API_KEY = 'lem377'

// Limites en MB (si pasan, no descarga)
const MAX_AUDIO_MB = 500
const MAX_VIDEO_MB = 400
const CACHE_TTL_MS = 12 * 60 * 1000

function getCache() {
  if (!global._playCache) global._playCache = new Map()
  return global._playCache
}

function pruneCache() {
  const cache = getCache()
  const now = Date.now()
  for (const [key, value] of cache.entries()) {
    if (!value || !value.expires || value.expires < now) cache.delete(key)
  }
}

function shortId() {
  return Math.random().toString(36).slice(2, 9)
}

function safeReact(m, emoji) {
  try {
    if (m && typeof m.react === 'function') return m.react(emoji).catch(function () {})
  } catch (e) {}
  return Promise.resolve()
}

function parseSizeToMB(raw) {
  if (raw == null) return 0
  if (typeof raw === 'number' && isFinite(raw)) return raw / (1024 * 1024)
  const s = String(raw).trim().replace(',', '.')
  const m = s.match(/([\d.]+)\s*(kb|mb|gb|b)?/i)
  if (!m) return 0
  const n = parseFloat(m[1])
  if (!isFinite(n)) return 0
  const u = (m[2] || 'mb').toLowerCase()
  if (u === 'gb') return n * 1024
  if (u === 'kb') return n / 1024
  if (u === 'b') return n / (1024 * 1024)
  return n
}

async function headSizeMB(url) {
  try {
    const res = await axios.get(url, {
      timeout: 15000,
      maxRedirects: 5,
      responseType: 'stream',
      validateStatus: function () { return true },
      headers: { 'User-Agent': 'Mozilla/5.0' }
    })
    const clen = Number(res.headers && (res.headers['content-length'] || res.headers['Content-Length']) || 0)
    if (res.data && typeof res.data.destroy === 'function') res.data.destroy()
    if (clen > 0) return clen / (1024 * 1024)
  } catch (e) {}
  return 0
}

function isYoutubeUrl(text) {
  return /youtu(\.be|be\.com)\//i.test(String(text || ''))
}

async function searchYoutube(query) {
  const url = SEARCH_API + '?q=' + encodeURIComponent(query)
  const res = await axios.get(url, {
    timeout: 30000,
    headers: {
      'User-Agent': 'Mozilla/5.0',
      'Accept': 'application/json'
    },
    validateStatus: function () { return true }
  })
  const data = res.data
  if (res.status >= 400) {
    throw new Error('Search HTTP ' + res.status + (data && data.message ? (': ' + data.message) : ''))
  }
  if (!data || !data.status || !Array.isArray(data.result) || !data.result.length) {
    return null
  }
  return data.result[0]
}

let handler = async (m, { conn, usedPrefix, command, text, args }) => {
  const prefix = typeof usedPrefix === 'string' ? usedPrefix : '.'
  const cmd = String(command || '').toLowerCase()

  if (cmd === 'playaudio' || cmd === 'playmp3' || cmd === 'playvid' || cmd === 'playvideo' || cmd === 'playmp4') {
    return handleDownload(m, conn, cmd, args, prefix)
  }

  if (!text || !String(text).trim()) {
    return conn.reply(
      m.chat,
      '✦ 𝗣𝗹𝗮𝘆\n\n> Usa: *' + prefix + 'play <nombre o link>*\n> Ejemplo: *' + prefix + 'play volvere guaracha*\n\n𝗕𝘆 𝗡𝗮𝘃𝗶',
      m
    )
  }

  pruneCache()
  const query = String(text).trim()

  try {
    await safeReact(m, '⌛')

    let info = null
    if (isYoutubeUrl(query)) {
      info = {
        title: query,
        channel: 'YouTube',
        duration: 'N/A',
        views: 'N/A',
        thumbnail: '',
        url: query
      }
      try {
        const s = await searchYoutube(query)
        if (s) info = s
      } catch (e) {}
    } else {
      info = await searchYoutube(query)
    }

    if (!info || !info.url) {
      await safeReact(m, '❌')
      return conn.reply(m.chat, '✦ No se encontraron resultados.\n\n𝗕𝘆 𝗡𝗮𝘃𝗶', m)
    }

    const key = shortId()
    getCache().set(key, {
      url: info.url,
      title: info.title || 'Sin titulo',
      channel: info.channel || 'N/A',
      duration: info.duration || 'N/A',
      views: info.views || 'N/A',
      thumbnail: info.thumbnail || '',
      expires: Date.now() + CACHE_TTL_MS,
      sender: m.sender
    })

    const body =
      '✦ 𝗬𝗼𝘂𝗧𝘂𝗯𝗲 𝗣𝗹𝗮𝘆\n\n' +
      '> Titulo: *' + String(info.title || 'Sin titulo').slice(0, 80) + '*\n' +
      '> Canal: ' + (info.channel || 'N/A') + '\n' +
      '> Duracion: ' + (info.duration || 'N/A') + '\n' +
      '> Vistas: ' + (info.views || 'N/A') + '\n\n' +
      '> Elige formato abajo\n' +
      '𝗕𝘆 𝗡𝗮𝘃𝗶'

    let imageMessage = null
    if (info.thumbnail) {
      try {
        const media = await prepareWAMessageMedia(
          { image: { url: info.thumbnail } },
          { upload: conn.waUploadToServer }
        )
        imageMessage = media.imageMessage
      } catch (e) {
        console.error('[play] thumb', e && e.message ? e.message : e)
      }
    }

    const nativeButtons = [
      {
        name: 'quick_reply',
        buttonParamsJson: JSON.stringify({
          display_text: '🎵 𝗠𝗣𝟯 (𝗔𝘂𝗱𝗶𝗼)',
          id: prefix + 'playaudio ' + key
        })
      },
      {
        name: 'quick_reply',
        buttonParamsJson: JSON.stringify({
          display_text: '📹 𝗠𝗣𝟰 (𝗩𝗶𝗱𝗲𝗼)',
          id: prefix + 'playvideo ' + key
        })
      }
    ]

    const headerObj = {
      title: '',
      hasMediaAttachment: Boolean(imageMessage)
    }
    if (imageMessage) headerObj.imageMessage = imageMessage

    const interactiveMessage = proto.Message.InteractiveMessage.fromObject({
      header: proto.Message.InteractiveMessage.Header.fromObject(headerObj),
      body: proto.Message.InteractiveMessage.Body.fromObject({ text: body }),
      footer: proto.Message.InteractiveMessage.Footer.fromObject({ text: '𝗕𝘆 𝗡𝗮𝘃𝗶 · Play' }),
      nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
        buttons: nativeButtons,
        messageParamsJson: JSON.stringify({ version: 1 })
      })
    })

    const msg = generateWAMessageFromContent(
      m.chat,
      {
        viewOnceMessage: {
          message: {
            messageContextInfo: {
              deviceListMetadata: {},
              deviceListMetadataVersion: 2
            },
            interactiveMessage: interactiveMessage
          }
        }
      },
      { userJid: conn.user.jid, quoted: m }
    )

    await conn.relayMessage(m.chat, msg.message, { messageId: msg.key.id })
    await safeReact(m, '✅')
  } catch (e) {
    console.error('[play]', e)
    await safeReact(m, '❌')
    return conn.reply(
      m.chat,
      '✦ Error en busqueda.\n> ' + (e && e.message ? e.message : e) + '\n\n𝗕𝘆 𝗡𝗮𝘃𝗶',
      m
    )
  }
}

async function handleDownload(m, conn, cmd, args, prefix) {
  pruneCache()
  const key = args && args[0] ? args[0] : null
  const entry = key ? getCache().get(key) : null

  if (!entry || !entry.url) {
    return conn.reply(
      m.chat,
      '✦ La busqueda expiro.\n> Vuelve a usar *' + prefix + 'play <nombre>*\n\n𝗕𝘆 𝗡𝗮𝘃𝗶',
      m
    )
  }

  const isAudio = cmd === 'playaudio' || cmd === 'playmp3'
  const maxMb = isAudio ? MAX_AUDIO_MB : MAX_VIDEO_MB

  try {
    await safeReact(m, '⌛')
    await conn.reply(
      m.chat,
      '✦ Descargando ' + (isAudio ? 'audio' : 'video') + '...\n> ' + String(entry.title).slice(0, 60) + '\n\n𝗕𝘆 𝗡𝗮𝘃𝗶',
      m
    )

    const quality = isAudio ? '320' : '360'
    const apiUrl =
      (isAudio ? AUDIO_API : VIDEO_API) +
      '?quality=' + quality +
      '&apikey=' + encodeURIComponent(API_KEY) +
      '&url=' + encodeURIComponent(entry.url)

    const res = await axios.get(apiUrl, {
      timeout: 120000,
      headers: {
        'User-Agent': 'Mozilla/5.0',
        'Accept': 'application/json'
      },
      validateStatus: function () { return true }
    })

    const data = res.data
    if (res.status >= 400 || !data || !data.status || !data.datos || !data.datos.url) {
      await safeReact(m, '❌')
      const extra = data && (data.mensaje || data.message) ? String(data.mensaje || data.message) : ('HTTP ' + res.status)
      return conn.reply(m.chat, '✦ No se pudo obtener el archivo.\n> ' + extra + '\n\n𝗕𝘆 𝗡𝗮𝘃𝗶', m)
    }

    const fileUrl = data.datos.url
    const fileName = data.datos.archivo || (isAudio ? 'audio.mp3' : 'video.mp4')
    const qualityLabel = data.datos.calidad || (isAudio ? '320kbps' : '360p')
    const titulo = data.titulo || entry.title
    const canal = data.canal || entry.channel
    const duracion = data.duracion || entry.duration

    let sizeMb = parseSizeToMB(data.datos.tamaño || data.datos.tamanio || data.datos.size)
    if (!sizeMb || sizeMb <= 0) sizeMb = await headSizeMB(fileUrl)

    if (sizeMb > maxMb) {
      await safeReact(m, '❌')
      return conn.reply(
        m.chat,
        '✦ Archivo muy pesado.\n> Peso: *' + sizeMb.toFixed(1) + ' MB*\n> Limite: *' + maxMb + ' MB*\n\n𝗕𝘆 𝗡𝗮𝘃𝗶',
        m
      )
    }

    const caption =
      '✦ ' + (isAudio ? '𝗔𝘂𝗱𝗶𝗼' : '𝗩𝗶𝗱𝗲𝗼') + '\n\n' +
      '> ' + String(titulo).slice(0, 80) + '\n' +
      '> Canal: ' + canal + '\n' +
      '> Duracion: ' + duracion + '\n' +
      '> Calidad: ' + qualityLabel +
      (sizeMb > 0 ? '\n> Peso: ' + sizeMb.toFixed(1) + ' MB' : '') +
      '\n\n𝗕𝘆 𝗡𝗮𝘃𝗶'

    if (isAudio) {
      await conn.sendMessage(
        m.chat,
        {
          audio: { url: fileUrl },
          mimetype: 'audio/mpeg',
          fileName: fileName,
          ptt: false
        },
        { quoted: m }
      )
      await conn.reply(m.chat, caption, m)
    } else {
      await conn.sendMessage(
        m.chat,
        {
          video: { url: fileUrl },
          mimetype: 'video/mp4',
          fileName: fileName,
          caption: caption
        },
        { quoted: m }
      )
    }

    await safeReact(m, '✅')
  } catch (e) {
    console.error('[play-dl]', e)
    await safeReact(m, '❌')
    return conn.reply(
      m.chat,
      '✦ Error al descargar.\n> ' + (e && e.message ? e.message : e) + '\n\n𝗕𝘆 𝗡𝗮𝘃𝗶',
      m
    )
  }
}

handler.help = ['play <nombre>', 'play2 <nombre>']
handler.tags = ['descargas']
handler.command = ['play', 'play2', 'playaudio', 'playmp3', 'playvideo', 'playvid', 'playmp4']
handler.register = true

export default handler
