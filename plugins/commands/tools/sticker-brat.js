import { sticker } from '../../library/sticker.js'
import axios from '../../library/http.js'
import fs from 'fs'
import path from 'path'
import os from 'os'

const delay = function (ms) {
  return new Promise(function (resolve) {
    setTimeout(resolve, ms)
  })
}

function isPng(buf) {
  return (
    Buffer.isBuffer(buf) &&
    buf.length > 8 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47
  )
}

function isJpeg(buf) {
  return Buffer.isBuffer(buf) && buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8
}

function isWebp(buf) {
  return (
    Buffer.isBuffer(buf) &&
    buf.length > 12 &&
    buf.toString('ascii', 0, 4) === 'RIFF' &&
    buf.toString('ascii', 8, 12) === 'WEBP'
  )
}

async function fetchBratBuffer(text) {
  const url = 'https://kepolu-brat.hf.space/brat'
  let lastError = null

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await axios.get(url, {
        params: { q: text },
        responseType: 'arraybuffer',
        timeout: 30000,
        headers: {
          accept: 'image/png,image/jpeg,image/webp,*/*',
          'user-agent': 'Mozilla/5.0'
        },
        validateStatus: function (status) {
          return status >= 200 && status < 300
        }
      })

      let buffer = Buffer.from(response.data)
      if (!Buffer.isBuffer(buffer)) buffer = Buffer.from(buffer)

      if (buffer.length < 50) throw new Error('Imagen vacia de la API')
      if (!isPng(buffer) && !isJpeg(buffer) && !isWebp(buffer)) {
        const asText = buffer.toString('utf8', 0, Math.min(200, buffer.length))
        throw new Error('API no devolvio imagen: ' + asText.slice(0, 80))
      }
      return buffer
    } catch (error) {
      lastError = error
      const status = error && error.response && error.response.status
      const retryAfter = Number(
        (error && error.response && error.response.headers && error.response.headers['retry-after']) || 0
      )
      if (status === 429 && attempt < 3) {
        await delay((retryAfter || 5) * 1000)
      } else if (attempt < 3) {
        await delay(1000 * attempt)
      }
    }
  }
  throw lastError || new Error('No se pudo contactar la API de brat')
}

async function bufferToSticker(buffer, pack, author) {
  try {
    const webp = await sticker(buffer, false, pack, author)
    if (webp && Buffer.isBuffer(webp) && webp.length > 50) return webp
  } catch (e1) {
    console.error('[brat-sticker-direct]', e1 && e1.message ? e1.message : e1)
  }

  const ext = isPng(buffer) ? '.png' : isJpeg(buffer) ? '.jpg' : '.bin'
  const tmp = path.join(os.tmpdir(), 'brat_' + Date.now() + ext)
  try {
    fs.writeFileSync(tmp, buffer)
    try {
      const webp2 = await sticker(false, tmp, pack, author)
      if (webp2 && Buffer.isBuffer(webp2) && webp2.length > 50) return webp2
    } catch (e2) {
      console.error('[brat-sticker-path]', e2 && e2.message ? e2.message : e2)
    }
    try {
      const webp3 = await sticker(fs.readFileSync(tmp), false, pack, author)
      if (webp3 && Buffer.isBuffer(webp3) && webp3.length > 50) return webp3
    } catch (e3) {
      console.error('[brat-sticker-reread]', e3 && e3.message ? e3.message : e3)
    }
  } finally {
    try {
      fs.unlinkSync(tmp)
    } catch (e) {}
  }

  return null
}

let handler = async (m, { conn, text }) => {
  const input = String(text || '').trim()

  if (!input) {
    return m.reply('✦ Ingresa un texto.\n> Ejemplo: *.brat hola*\n\nBy Navi')
  }
  if (input.length > 250) {
    return m.reply('✦ Maximo 250 caracteres.\n\nBy Navi')
  }

  try {
    try {
      if (m.react) await m.react('🕒')
    } catch (e) {}

    const buffer = await fetchBratBuffer(input)

    let pack = global.packsticker || 'Mahiru'
    let author = global.packsticker2 || 'By Navi'
    try {
      const user = global.db && typeof global.db.getUser === 'function'
        ? global.db.getUser(m.sender)
        : (global.db && global.db.data && global.db.data.users && global.db.data.users[m.sender]) || {}
      if (user.text1) pack = user.text1
      if (user.text2) author = user.text2
    } catch (e) {}

    // URL directa (suele pasar mejor el assertMedia)
    const apiUrl = 'https://kepolu-brat.hf.space/brat?q=' + encodeURIComponent(input)
    let webp = null
    try {
      webp = await sticker(false, apiUrl, pack, author)
    } catch (e) {
      console.error('[brat-url]', e && e.message ? e.message : e)
    }

    if (!webp || !Buffer.isBuffer(webp) || webp.length < 50) {
      webp = await bufferToSticker(buffer, pack, author)
    }

    if (webp && Buffer.isBuffer(webp) && webp.length > 50) {
      await conn.sendMessage(m.chat, { sticker: webp }, { quoted: m })
      try {
        if (m.react) await m.react('✅')
      } catch (e) {}
      return
    }

    // Fallback: imagen normal
    await conn.sendMessage(
      m.chat,
      {
        image: buffer,
        caption: '✦ Brat (imagen)\n> No se pudo convertir a sticker.\n\nBy Navi'
      },
      { quoted: m }
    )
    try {
      if (m.react) await m.react('✅')
    } catch (e) {}
  } catch (error) {
    console.error('[brat]', error)
    try {
      if (m.react) await m.react('❌')
    } catch (e) {}
    return m.reply(
      '✦ Error generando brat.\n> ' + (error && error.message ? error.message : error) + '\n\nBy Navi'
    )
  }
}

handler.command = ['brat']
handler.tags = ['sticker']
handler.help = ['brat <texto>']
handler.register = true

export default handler
