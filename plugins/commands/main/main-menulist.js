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
  try {
    const prefix = typeof usedPrefix === 'string' ? usedPrefix : '.'

    const user = (global.db && typeof global.db.getUser === 'function')
      ? global.db.getUser(m.sender)
      : {}
    const exp = user.exp || 0
    const level = user.level || 0
    const role = user.role || 'Newbie'

    let name = 'Usuario'
    try {
      name = await conn.getName(m.sender)
    } catch (e) {}

    const _uptime = process.uptime() * 1000
    let _muptime
    if (process.send) {
      process.send('uptime')
      _muptime = await new Promise(function (resolve) {
        process.once('message', resolve)
        setTimeout(resolve, 1000)
      }) * 1000
    }

    const muptime = clockString(_muptime)
    const uptime = clockString(_uptime)
    let totalreg = 0
    try {
      totalreg = await Promise.resolve(
        global.db && typeof global.db.countUsers === 'function'
          ? global.db.countUsers()
          : 0
      )
    } catch (e) {
      totalreg = 0
    }

    const nodeVer = (process.versions && process.versions.node) || 'N/A'
    const version = (global.vs || global.version || '2.2.0')

    const fkontak = await getMenuQuoted(m)
    const media = await getMenuMedia(conn)

    const sections = [{
      title: '*OWNER VER EL CREADOR DEL BOT*',
      rows: [
        { title: 'VER OWNER', description: 'lista completa de comandos', id: prefix + 'owner' },
        { title: '᭝ 𝗠𝗘𝗡𝗨 𝗗𝗘𝗦𝗖𝗔𝗥𝗚𝗔𝗦', description: 'musica, video, tiktok, ig, fb y mas', id: prefix + 'menudescargas' },
        { title: '᭝ 𝗠𝗘𝗡𝗨 𝗘𝗖𝗢𝗡𝗢𝗠𝗜𝗔', description: 'rpg, economia, mina, caza y aventura', id: prefix + 'menueconomia' },
        { title: '᭝ 𝗠𝗘𝗡𝗨 𝗚𝗔𝗖𝗛𝗔', description: 'gacha, roll y coleccion de waifus', id: prefix + 'menugacha' },
        { title: '᭝ 𝗠𝗘𝗡𝗨 𝗦𝗧𝗜𝗖𝗞𝗘𝗥𝗦', description: 'crea stickers y animados', id: prefix + 'menusticker' },
        { title: '᭝ 𝗠𝗘𝗡𝗨 𝗧𝗢𝗢𝗟𝗦', description: 'herramientas y utilidades del bot', id: prefix + 'menuherramientas' },
        { title: '᭝ 𝗠𝗘𝗡𝗨 𝗣𝗘𝗥𝗙𝗜𝗟', description: 'tu perfil, registro y nivel', id: prefix + 'menuperfil' },
        { title: '᭝ 𝗠𝗘𝗡𝗨 𝗚𝗥𝗨𝗣𝗢𝗦', description: 'comandos para administrar grupos', id: prefix + 'menugrupo' },
        { title: '᭝ 𝗠𝗘𝗡𝗨 𝗔𝗡𝗜𝗠𝗘', description: 'reacciones y busquedas de anime', id: prefix + 'menuanime' },
        { title: '᭝ 𝗠𝗘𝗡𝗨 𝗝𝗨𝗘𝗚𝗢𝗦', description: 'minijuegos para jugar en el grupo', id: prefix + 'menujuegos' },
        { title: '᭝ 𝗠𝗘𝗡𝗨 𝗡𝗦𝗙𝗪', description: 'comandos +18 solo para adultos', id: prefix + 'menunsfw' },
        { title: '᭝ 𝗠𝗘𝗡𝗨 𝗕𝗨𝗦𝗤𝗨𝗘𝗗𝗔𝗦', description: 'busquedas de google, letras, info', id: prefix + 'menubusquedas' }
      ]
    }]

    let bodyText = `

> Elige una categoria abajo
`.trim()

    bodyText = bodyText
      .replace(/%name/g, name)
      .replace(/%exp/g, String(exp))
      .replace(/%level/g, String(level))
      .replace(/%role/g, String(role))

    const botname = getBotDisplayName(conn)

    const beforeText = defaultMenu.before
      .replace(/%name/g, name)
      .replace(/%botname/g, botname)
      .replace(/%muptime/g, muptime)
      .replace(/%uptime/g, uptime)
      .replace(/%totalreg/g, String(totalreg))
      .replace(/%node/g, String(nodeVer))
      .replace(/%version/g, String(version))

    const nativeButtons = [
      {
        name: 'quick_reply',
        buttonParamsJson: JSON.stringify({
          display_text: '',
          id: prefix + ''
        })
      },
      {
        name: 'single_select',
        buttonParamsJson: JSON.stringify({
          title: '《✧》 VER MENU',
          sections: sections
        })
      }
    ]

    const interactiveMessage = proto.Message.InteractiveMessage.fromObject({
      header: proto.Message.InteractiveMessage.Header.fromObject({
        title: '',
        hasMediaAttachment: true,
        imageMessage: media.imageMessage
      }),
      body: proto.Message.InteractiveMessage.Body.fromObject({
        text: beforeText + '\n\n' + bodyText
      }),
      footer: proto.Message.InteractiveMessage.Footer.fromObject({
        text: 'usa #menumanual si no puedes usar los botones · By Navi'
      }),
      nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
        buttons: nativeButtons,
        messageParamsJson: JSON.stringify({ version: 1 })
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
            interactiveMessage: interactiveMessage
          }
        }
      },
      { userJid: conn.user.jid, quoted: fkontak || m }
    )

    await conn.relayMessage(m.chat, msgi.message, { messageId: msgi.key.id })
    try {
      if (m && typeof m.react === 'function') await m.react('✅')
    } catch (e) {}
  } catch (e) {
    console.error('[menu]', e)
    await conn.reply(
      m.chat,
      '꒰ 💔 Oops... ꒱ 𝗻𝗼 𝘀𝗲 𝗽𝘂𝗱𝗼 𝗰𝗮𝗿𝗴𝗮𝗿 𝗲𝗹 𝗺𝗲𝗻𝘂́.\n\n*Razón:* ' + e,
      m
    )
  }
}

handler.help = ['menu']
handler.tags = ['main']
handler.register = true
handler.command = ['menu', 'menú', 'help', 'listmenu']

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
