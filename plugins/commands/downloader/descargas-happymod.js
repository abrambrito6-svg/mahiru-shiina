import { prepareWAMessageMedia, generateWAMessageFromContent, proto } from '@whiskeysockets/baileys'
import axios from '../../library/http.js'

const CACHE_TTL_MS = 10 * 60 * 1000
const HM_BASE = 'https://happymod.to'

function getCache() {
  if (!global._happymodCache) global._happymodCache = new Map()
  return global._happymodCache
}

function pruneCache() {
  const cache = getCache()
  const now = Date.now()
  for (const [key, value] of cache.entries()) {
    if (!value || !value.expires || value.expires < now) cache.delete(key)
  }
}

function shortId() {
  return Math.random().toString(36).slice(2, 8)
}

function safeReact(m, emoji) {
  try {
    if (m && typeof m.react === 'function') return m.react(emoji).catch(function () {})
  } catch (e) {}
  return Promise.resolve()
}

async function searchHappyMod(query) {
  const url = HM_BASE + '/search.html?q=' + encodeURIComponent(query)
  const res = await axios.get(url, {
    timeout: 25000,
    headers: {
      'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile Safari/537.36',
      'Accept-Language': 'es-ES,es;q=0.9,en;q=0.8'
    },
    responseType: 'text',
    transformResponse: [function (d) { return d }]
  })

  const html = String(res.data || '')
  const parts = html.split('class="pdt-app-box"').slice(1, 4)
  const list = []

  for (let i = 0; i < parts.length; i++) {
    const p = parts[i]
    const hrefMatch = p.match(/href="(\/[^"]*?mod\/[^"]+\/)"/i)
    const titleMatch = p.match(/title="([^"]+)"/i)
    const imgMatch = p.match(/data-original="(https?:\/\/[^"]+)"/i) || p.match(/data-src="(https?:\/\/[^"]+)"/i)
    const verMatch = p.match(/a-search-num[^>]*>([^<]+)/i)

    if (!hrefMatch) continue

    const path = hrefMatch[1]
    const nombre = titleMatch ? titleMatch[1].trim() : path
    const imagen = imgMatch ? imgMatch[1] : ''
    const version = verMatch ? verMatch[1].trim() : 'N/A'
    const link = HM_BASE + path

    list.push({
      nombre: nombre,
      version: version,
      link: link,
      imagen: imagen
    })
  }

  return list
}

let handler = async (m, { conn, usedPrefix, command, text, args }) => {
  const prefix = typeof usedPrefix === 'string' ? usedPrefix : '.'

  if (command === 'hmdget' || command === 'happymodget') {
    return handleDownload(m, conn, text, args)
  }

  if (!text || !String(text).trim()) {
    return conn.reply(
      m.chat,
      '✦ 𝗛𝗮𝗽𝗽𝘆𝗠𝗼𝗱 𝗦𝗲𝗮𝗿𝗰𝗵\n\n> Usa: *' + prefix + 'happymod <nombre>*\n> Ejemplo: *' + prefix + 'happymod minecraft*\n\n𝗕𝘆 𝗡𝗮𝘃𝗶',
      m
    )
  }

  pruneCache()
  const query = String(text).trim()

  try {
    await safeReact(m, '⌛')

    const top = await searchHappyMod(query)
    if (!top.length) {
      return conn.reply(m.chat, '✦ No se encontraron resultados para: *' + query + '*\n\n𝗕𝘆 𝗡𝗮𝘃𝗶', m)
    }

    const key = shortId()
    getCache().set(key, { items: top, expires: Date.now() + CACHE_TTL_MS, sender: m.sender })

    const rows = top.map(function (item, i) {
      return {
        title: '✦ ' + String(item.nombre || 'Sin nombre').slice(0, 40),
        description: 'Score ' + String(item.version || '?') + ' · tocar para descargar',
        id: prefix + 'hmdget ' + key + ' ' + i
      }
    })

    let body = '✦ 𝗛𝗮𝗽𝗽𝘆𝗠𝗼𝗱 𝗦𝗲𝗮𝗿𝗰𝗵\n> Busqueda: *' + query + '*\n> Resultados: *' + top.length + '*\n\n'
    for (let i = 0; i < top.length; i++) {
      const item = top[i]
      body += '✦ *' + (i + 1) + '.* ' + String(item.nombre || 'Sin nombre').slice(0, 48) + '\n> Score: ' + (item.version || 'N/A') + '\n\n'
    }
    body += '> Elige uno en el boton de abajo\n𝗕𝘆 𝗡𝗮𝘃𝗶'

    let imageMessage = null
    const cover = top[0] && top[0].imagen ? top[0].imagen : null
    if (cover) {
      try {
        const media = await prepareWAMessageMedia(
          { image: { url: cover } },
          { upload: conn.waUploadToServer }
        )
        imageMessage = media.imageMessage
      } catch (e) {
        console.error('[happymod] cover', e && e.message ? e.message : e)
      }
    }

    const sections = [{ title: '✦ Resultados HappyMod', rows: rows }]
    const nativeButtons = [{
      name: 'single_select',
      buttonParamsJson: JSON.stringify({
        title: '✦ Ver descargas',
        sections: sections
      })
    }]

    const headerObj = {
      title: '',
      hasMediaAttachment: Boolean(imageMessage)
    }
    if (imageMessage) headerObj.imageMessage = imageMessage

    const interactiveMessage = proto.Message.InteractiveMessage.fromObject({
      header: proto.Message.InteractiveMessage.Header.fromObject(headerObj),
      body: proto.Message.InteractiveMessage.Body.fromObject({ text: body }),
      footer: proto.Message.InteractiveMessage.Footer.fromObject({ text: '𝗕𝘆 𝗡𝗮𝘃𝗶 · HappyMod' }),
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
    console.error('[happymod]', e)
    await safeReact(m, '❌')
    return conn.reply(
      m.chat,
      '✦ Error al buscar en HappyMod.\n> ' + (e && e.message ? e.message : e) + '\n\n𝗕𝘆 𝗡𝗮𝘃𝗶',
      m
    )
  }
}

async function handleDownload(m, conn, text, args) {
  pruneCache()
  const key = args && args[0] ? args[0] : null
  const index = Number(args && args[1] !== undefined ? args[1] : NaN)
  const entry = key ? getCache().get(key) : null

  if (!entry || !entry.items || isNaN(index) || !entry.items[index]) {
    return conn.reply(
      m.chat,
      '✦ La busqueda expiro o el resultado no existe.\n> Vuelve a usar *happymod <nombre>*\n\n𝗕𝘆 𝗡𝗮𝘃𝗶',
      m
    )
  }

  const item = entry.items[index]
  const nombre = item.nombre || 'mod'
  const version = item.version || 'N/A'
  const link = item.link
  const imagen = item.imagen

  if (!link) {
    return conn.reply(m.chat, '✦ Este resultado no trae link.\n\n𝗕𝘆 𝗡𝗮𝘃𝗶', m)
  }

  const caption =
    '✦ 𝗗𝗲𝘀𝗰𝗮𝗿𝗴𝗮 𝗛𝗮𝗽𝗽𝘆𝗠𝗼𝗱\n\n> Nombre: *' + nombre + '*\n> Score: *' + version + '*\n> Link:\n' + link + '\n\n𝗕𝘆 𝗡𝗮𝘃𝗶'

  try {
    if (imagen) {
      await conn.sendMessage(m.chat, { image: { url: imagen }, caption: caption }, { quoted: m })
    } else {
      await conn.reply(m.chat, caption, m)
    }
  } catch (e) {
    await conn.reply(m.chat, caption, m)
  }
}

handler.help = ['happymod <nombre>']
handler.tags = ['descargas']
handler.command = ['happymod', 'hmod', 'modapk', 'happyapk', 'happymodget', 'hmdget']
handler.register = true

export default handler
