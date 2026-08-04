import baileys from '@whiskeysockets/baileys'
import { enqueueMediaJob, getMediaQueueConnection } from '../../library/queue.js'

const MAX_RESULTS = 5

const delay = function (ms) {
  return new Promise(function (resolve) {
    setTimeout(resolve, ms)
  })
}

function safeReact(m, emoji) {
  try {
    if (m && typeof m.react === 'function') return m.react(emoji).catch(function () {})
  } catch (e) {}
  return Promise.resolve()
}

async function sendAlbumMessage(conn, jid, medias, options) {
  options = options || {}
  if (typeof jid !== 'string') throw new TypeError('jid invalido')
  if (!medias || medias.length < 2) throw new RangeError('Se necesitan al menos 2 imagenes')

  const caption = options.text || options.caption || ''
  const delayMs = !isNaN(options.delay) ? options.delay : 450
  const quoted = options.quoted || null

  const album = baileys.generateWAMessageFromContent(
    jid,
    {
      messageContextInfo: {},
      albumMessage: { expectedImageCount: medias.length }
    },
    quoted ? { quoted: quoted } : {}
  )

  await conn.relayMessage(album.key.remoteJid, album.message, { messageId: album.key.id })

  for (let i = 0; i < medias.length; i++) {
    const type = medias[i].type
    const data = medias[i].data
    const payload = {}
    payload[type] = data
    if (i === 0 && caption) payload.caption = caption

    const img = await baileys.generateWAMessage(
      album.key.remoteJid,
      payload,
      { upload: conn.waUploadToServer }
    )

    img.message.messageContextInfo = {
      messageAssociation: {
        associationType: 1,
        parentMessageKey: album.key
      }
    }

    await conn.relayMessage(img.key.remoteJid, img.message, { messageId: img.key.id })
    await delay(delayMs)
  }

  return album
}

function registerPinterestQueueHandler() {
  if (!global.queueHandlers) global.queueHandlers = new Map()
  if (global.queueHandlers.has('pinterest:album')) return

  global.queueHandlers.set('pinterest:album', async function (job) {
    const activeConn = getMediaQueueConnection()
    if (!activeConn) throw new Error('No hay conexion activa para la cola multimedia')
    await sendAlbumMessage(activeConn, job.jid, job.medias, job.options || {})
  })
}

async function pinterestScraper(query, limit) {
  limit = limit || MAX_RESULTS
  const url =
    'https://id.pinterest.com/resource/BaseSearchResource/get/?source_url=%2Fsearch%2Fpins%2F%3Fq%3D' +
    encodeURIComponent(query) +
    '%26rs%3Dtyped&data=%7B%22options%22%3A%7B%22query%22%3A%22' +
    encodeURIComponent(query) +
    '%22%2C%22scope%22%3A%22pins%22%2C%22rs%22%3A%22typed%22%7D%2C%22context%22%3A%7B%7D%7D'

  const headers = {
    accept: 'application/json, text/javascript, */*; q=0.01',
    'accept-language': 'es-ES,es;q=0.9,en;q=0.8',
    referer: 'https://id.pinterest.com/',
    'user-agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
    'x-app-version': 'c056fb7',
    'x-pinterest-appstate': 'active',
    'x-pinterest-pws-handler': 'www/index.js',
    'x-pinterest-source-url': '/',
    'x-requested-with': 'XMLHttpRequest'
  }

  const res = await fetch(url, { headers: headers })
  if (!res.ok) throw new Error('Pinterest HTTP ' + res.status)

  const json = await res.json()
  const raw =
    json &&
    json.resource_response &&
    json.resource_response.data &&
    json.resource_response.data.results
      ? json.resource_response.data.results
      : []

  const results = []
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i]
    if (!item || !item.images) continue

    const image_large = (item.images.orig && item.images.orig.url) || null
    const imageKeys = Object.keys(item.images)
    let mediumKey = imageKeys[0]
    for (let k = 0; k < imageKeys.length; k++) {
      if (/4\d{2}x|5\d{2}x|6\d{2}x/.test(imageKeys[k])) {
        mediumKey = imageKeys[k]
        break
      }
    }
    const image_medium = (item.images[mediumKey] && item.images[mediumKey].url) || null
    const image_small = (item.images['236x'] && item.images['236x'].url) || null
    const urlImg = image_large || image_medium || image_small
    if (!urlImg) continue

    results.push({
      title: item.grid_title || item.title || 'Sin titulo',
      url: urlImg
    })
    if (results.length >= limit) break
  }

  return results
}

const handler = async (m, { conn, args, command, usedPrefix }) => {
  const prefix = typeof usedPrefix === 'string' ? usedPrefix : '#'

  if (!args || !args[0]) {
    return conn.reply(
      m.chat,
      '✦ Pinterest\n\n> Usa: *' + prefix + command + ' <busqueda>*\n> Ejemplo: *' + prefix + command + ' mahiru shiina*\n\nBy Navi',
      m
    )
  }

  const query = args.join(' ')

  try {
    await safeReact(m, '⌛')

    const images = await pinterestScraper(query, MAX_RESULTS)

    if (!images.length) {
      await safeReact(m, '❌')
      return conn.reply(
        m.chat,
        '✦ No encontre imagenes para: *' + query + '*\n\nBy Navi',
        m
      )
    }

    if (images.length === 1) {
      await conn.sendMessage(
        m.chat,
        {
          image: { url: images[0].url },
          caption:
            '✦ Pinterest\n> Busqueda › *' + query + '*\n> Resultados › *1*\n\nBy Navi'
        },
        { quoted: m }
      )
      await safeReact(m, '✅')
      return
    }

    const sendCount = Math.min(images.length, MAX_RESULTS)

    await conn.reply(
      m.chat,
      '✦ Pinterest Search\n\n> Busqueda › *' +
        query +
        '*\n> Resultados › *' +
        sendCount +
        '*\n> Enviando carrusel...\n\nBy Navi',
      m
    )

    const albumImages = []
    for (let i = 0; i < sendCount; i++) {
      albumImages.push({
        type: 'image',
        data: { url: images[i].url }
      })
    }

    registerPinterestQueueHandler()

    try {
      await enqueueMediaJob(
        'pinterest:album',
        {
          jid: m.chat,
          medias: albumImages,
          options: {
            caption: '✦ Pinterest › *' + query + '*\nBy Navi',
            quoted: m,
            delay: 450
          }
        },
        { conn: conn }
      )
    } catch (queueErr) {
      console.error('[pin-queue]', queueErr)
      await sendAlbumMessage(conn, m.chat, albumImages, {
        caption: '✦ Pinterest › *' + query + '*\nBy Navi',
        quoted: m,
        delay: 450
      })
    }

    await safeReact(m, '✅')
  } catch (e) {
    console.error('[pinterest]', e)
    await safeReact(m, '❌')
    return conn.reply(
      m.chat,
      '✦ Error al buscar en Pinterest.\n> ' + (e && e.message ? e.message : e) + '\n\nBy Navi',
      m
    )
  }
}

handler.help = ['pin <busqueda>', 'pinterest <busqueda>']
handler.tags = ['busqueda', 'downloader']
handler.command = ['pin', 'pinterest', 'pins']
handler.register = true

export default handler
