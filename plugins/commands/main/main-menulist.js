import path from 'path'
import fs from 'fs'
import { prepareWAMessageMedia, generateWAMessageFromContent, proto } from '@whiskeysockets/baileys'
import moment from 'moment-timezone'

let menuThumbPromise = null

function getBotDisplayName(conn) {
  try {
    const jid = (conn.user && (conn.user.jid || conn.user.id)) || 'bot'
    const safe = String(jid).replace(/[^a-z0-9]/gi, '_')
    const file = path.join(process.cwd(), 'plugins', 'botnames', safe + '.txt')
    if (fs.existsSync(file)) {
      const t = fs.readFileSync(file, 'utf8').trim()
      if (t) return t
    }
    if (global._botNames && global._botNames.get(jid)) return global._botNames.get(jid)
    if (global.db && typeof global.db.get === 'function') {
      const st = global.db.get('settings', jid) || {}
      if (st.botName) return String(st.botName)
    }
    if (conn.user && conn.user.name) return String(conn.user.name)
  } catch (e) {}
  return 'Mahiru'
}

const defaultMenu = {
  before: `⋆˚¡𝗛𝗼𝗹𝗮 *%name*! ${ucapan()} ˚｡
𝘀𝗼𝘆 *%botname* ⋆ 𝗻𝗼 𝘀𝗼𝘆 𝘁𝘂 𝗲𝘀𝗽𝗼𝘀𝗮,
𝗽𝗲𝗿𝗼 𝘀𝗶́ 𝘁𝘂 𝗯𝗼𝘁 𝗳𝗮𝘃𝗼𝗿𝗶𝘁𝗼 (˶ᵔ ᵕ ᵔ˶) > 𝘅𝗱

> 《✧》 𝗜𝗡𝗙𝗢 𝗗𝗘𝗟 𝗕𝗢𝗧
> ✿ 𝗗𝘂𝗲𝗻̃𝗼 › +502 5603 7776
> ✿ 𝗠𝗼𝗱𝗼 › Público
> ✿ 𝗠𝘂𝗹𝘁𝗶 𝗗𝗲𝘃𝗶𝗰𝗲 › Sí
> ✿ 𝗨𝗽𝘁𝗶𝗺𝗲 › %uptime
> ✿ 𝗨𝘀𝘂𝗮𝗿𝗶𝗼𝘀 › %totalreg
> ✿ 𝗡𝗼𝗱𝗲 › %node
> ✿ 𝗩𝗲𝗿𝘀𝗶𝗼́𝗻 › %version`.trim()
}

    
      
 let handler = async (m, { conn, usedPrefix }) => {
  const prefix = typeof usedPrefix === 'string' ? usedPrefix : '.'

  try {
    let name = 'Usuario'
    try { name = await conn.getName(m.sender) } catch (e) {}

    const botname = getBotDisplayName(conn)
    const uptime = clockString(process.uptime() * 1000)
    const nodeVer = process.versions?.node || 'N/A'
    const version = global.vs || global.version || '2.2.0'

    let totalreg = 0
    try {
      totalreg = await Promise.resolve(
        global.db?.countUsers ? global.db.countUsers() : 0
      )
    } catch (e) {}

    const beforeText = defaultMenu.before
      .replace(/%name/g, name)
      .replace(/%botname/g, botname)
      .replace(/%muptime/g, uptime)
      .replace(/%uptime/g, uptime)
      .replace(/%totalreg/g, String(totalreg))
      .replace(/%node/g, String(nodeVer))
      .replace(/%version/g, String(version))

    const sections = [{
      title: 'MENU PRINCIPAL',
      rows: [
        { title: 'VER OWNER', description: 'creador del bot', id: prefix + 'owner' },
        { title: 'MENU DESCARGAS', description: 'musica, video, tiktok, ig, fb', id: prefix + 'menudescargas' },
        { title: 'MENU ECONOMIA', description: 'rpg, economia, mina, caza', id: prefix + 'menueconomia' },
        { title: 'MENU GACHA', description: 'gacha, roll y waifus', id: prefix + 'menugacha' },
        { title: 'MENU STICKERS', description: 'crea stickers', id: prefix + 'menusticker' },
        { title: 'MENU TOOLS', description: 'herramientas', id: prefix + 'menuherramientas' },
        { title: 'MENU PERFIL', description: 'perfil y nivel', id: prefix + 'menuperfil' },
        { title: 'MENU GRUPOS', description: 'admin de grupos', id: prefix + 'menugrupo' },
        { title: 'MENU ANIME', description: 'anime y reacciones', id: prefix + 'menuanime' },
        { title: 'MENU JUEGOS', description: 'minijuegos', id: prefix + 'menujuegos' },
        { title: 'MENU NSFW', description: 'solo adultos', id: prefix + 'menunsfw' },
        { title: 'MENU BUSQUEDAS', description: 'google, letras, info', id: prefix + 'menubusquedas' }
      ]
    }]

    const listText =
      beforeText +
      '\n\n《✧》 *CATEGORIAS*\n' +
      sections[0].rows.map(r => `✦ ${r.id} — ${r.description}`).join('\n') +
      '\n\n_By Navi_'

    // --- 1) Intentamos menú interactivo con imagen ---
    try {
      const media = await getMenuMedia(conn)

      const interactiveMessage = proto.Message.InteractiveMessage.fromObject({
        header: proto.Message.InteractiveMessage.Header.fromObject({
          title: '',
          hasMediaAttachment: !!media?.imageMessage,
          ...(media?.imageMessage ? { imageMessage: media.imageMessage } : {})
        }),
        body: proto.Message.InteractiveMessage.Body.fromObject({
          text: beforeText + '\n\n> Elige una categoria abajo'
        }),
        footer: proto.Message.InteractiveMessage.Footer.fromObject({
          text: 'By Navi · si no ves botones usa ' + prefix + 'menumanual'
        }),
        nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
          buttons: [{
            name: 'single_select',
            buttonParamsJson: JSON.stringify({
              title: 'VER MENU',
              sections
            })
          }]
        })
      })

      const msgi = generateWAMessageFromContent(
        m.chat,
        {
          viewOnceMessage: {
            message: {
              messageContextInfo: {
                deviceListMetadata: {},
                deviceListMetadataVersion: 2
              },
              interactiveMessage
            }
          }
        },
        { userJid: conn.user.jid, quoted: m }
      )

      const sent = await conn.relayMessage(m.chat, msgi.message, { messageId: msgi.key.id })
      if (sent) {
        try { if (m.react) await m.react('✅') } catch (e) {}
        return
      }
      throw new Error('relay vacío')
    } catch (err) {
      console.error('[menu] interactive falló:', err?.message || err)
    }

    // --- 2) Fallback: imagen + caption ---
    try {
      await conn.sendMessage(m.chat, {
        image: { url: 'https://files.catbox.moe/31lq71.png' },
        caption: listText
      }, { quoted: m })
      try { if (m.react) await m.react('✅') } catch (e) {}
      return
    } catch (err2) {
      console.error('[menu] imagen falló:', err2?.message || err2)
    }

    // --- 3) Fallback final: solo texto ---
    await conn.sendMessage(m.chat, { text: listText }, { quoted: m })
    try { if (m.react) await m.react('✅') } catch (e) {}
  } catch (e) {
    console.error('[menu] ERROR:', e)
    await conn.reply(m.chat, 'Menu error: ' + (e?.message || e), m)
  }
}
  

handler.help = ['menu1']
handler.tags = ['main1']
handler.register = true
handler.command = ['menu1', 'menú1', 'help1', 'listmenu1']

export default handler

async function getMenuThumb() {
  if (!menuThumbPromise) {
    menuThumbPromise = fetch('https://files.catbox.moe/31lq71.png')
      .then(function (res) {
        return res.ok ? res.arrayBuffer() : null
      })
      .then(function (buffer) {
        return buffer ? Buffer.from(buffer) : null
      })
      .catch(function () {
        return null
      })
  }
  return menuThumbPromise
}

async function getMenuQuoted(fallback) {
  const thumb2 = await getMenuThumb()
  if (!thumb2) return fallback
  return {
    key: {
      participant: '0@s.whatsapp.net',
      remoteJid: 'status@broadcast',
      fromMe: false,
      id: 'Halo'
    },
    message: {
      productMessage: {
        product: {
          productImage: { jpegThumbnail: thumb2 },
          title: 'MENU LIST • Mahiru Shiina',
          description: 'INTERACTIVE MENU',
          retailerId: 'INFO',
          productImageCount: 1
        },
        businessOwnerJid: '0@s.whatsapp.net'
      }
    },
    participant: '0@s.whatsapp.net'
  }
}

async function getMenuMedia(conn) {
  if (!global._menuMediaCache) global._menuMediaCache = new Map()

  const botJid = (conn.user && conn.user.jid) || 'bot'
  const cached = global._menuMediaCache.get(botJid)
  if (cached) return cached

  const BANNERS_DIR = path.join(process.cwd(), 'plugins', 'banners')
  const safeJid = String(botJid).replace(/[^a-z0-9]/gi, '_')
  const bannerPath = path.join(BANNERS_DIR, safeJid + '.jpg')

  let imageSource
  try {
    const fs = await import('fs')
    if (fs.existsSync(bannerPath)) {
      imageSource = { image: { url: bannerPath } }
    } else {
      imageSource = { image: { url: 'https://files.catbox.moe/31lq71.png' } }
    }
  } catch (e) {
    imageSource = { image: { url: 'https://files.catbox.moe/31lq71.png' } }
  }

  const media = await prepareWAMessageMedia(imageSource, {
    upload: conn.waUploadToServer
  })
  global._menuMediaCache.set(botJid, media)
  return media
}

function clockString(ms) {
  const d = isNaN(ms) ? '--' : Math.floor(ms / 86400000)
  const h = isNaN(ms) ? '--' : Math.floor(ms / 3600000) % 24
  const m = isNaN(ms) ? '--' : Math.floor(ms / 60000) % 60
  return [d, 'D ', h, 'H ', m, 'M'].join('')
}

function ucapan() {
  const time = moment.tz('America/Lima').format('HH')
  let res = 'Buenas Noches'
  if (time >= 5 && time < 12) res = 'Buenos Dias'
  else if (time >= 12 && time < 18) res = 'Buenas Tardes'
  else if (time >= 18) res = 'Buenas Noches'
  return res
}