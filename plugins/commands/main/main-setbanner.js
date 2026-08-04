import fs from 'fs'
import path from 'path'
import sharp from 'sharp'

const BANNERS_DIR = path.join(process.cwd(), 'plugins', 'banners')

let handler = async (m, { conn }) => {
  try {
    const q = m.quoted ? m.quoted : m
    const mime = (q.msg || q).mimetype || q.mediaType || ''

    if (!/image/.test(mime)) {
      return m.reply('🥀 Responde a una *imagen* con el comando *setbanner* para cambiar el banner del menú de este bot.')
    }

    const media = await q.download()
    if (!media || !Buffer.isBuffer(media) || media.length < 100) {
      return m.reply('🥀 No pude descargar la imagen. Mándala otra vez.')
    }

    // Solo este bot (main o sub-bot)
    const botJid = conn?.user?.jid || conn?.authState?.creds?.me?.jid
    if (!botJid) return m.reply('🥀 No se pudo identificar este bot. Intenta de nuevo.')

    const safeJid = String(botJid).replace(/[^a-z0-9]/gi, '_')
    if (!fs.existsSync(BANNERS_DIR)) {
      fs.mkdirSync(BANNERS_DIR, { recursive: true })
    }

    const bannerPath = path.join(BANNERS_DIR, `${safeJid}.jpg`)

    // Convertir a JPG limpio (evita webp/png rotos en el menú)
    const jpgBuffer = await sharp(media)
      .rotate()
      .jpeg({ quality: 90, mozjpeg: true })
      .toBuffer()

    fs.writeFileSync(bannerPath, jpgBuffer)

    // Limpiar caché SOLO de este bot
    if (!global._menuMediaCache) global._menuMediaCache = new Map()
const menuMediaCache = global._menuMediaCache
    global._menuMediaCache.delete(botJid)

    await conn.sendMessage(m.chat, {
      image: jpgBuffer,
      caption: `✅ Banner del menú actualizado *solo para este bot*.\n\nUsa *menu* para verlo.\n\n\`Bot:\` ${botJid.split('@')[0]}`
    }, { quoted: m })

    m.react?.('✅')
  } catch (e) {
    console.error('[setbanner]', e)
    m.reply(`💔 Error al guardar el banner:\n${e?.message || e}`)
  }
}

handler.help = ['setbanner']
handler.tags = ['owner', 'tools']
handler.command = ['setbanner', 'setmenubanner', 'menubanner']
// Sin owner/rowner estricto: cada sub-bot puede cambiar el suyo
handler.register = false

export default handler
