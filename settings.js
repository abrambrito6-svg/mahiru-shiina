import { watchFile, unwatchFile } from 'fs'
import chalk from 'chalk'
import { fileURLToPath } from 'url'
import fs from 'fs'
import cheerio from 'cheerio'
import axios from './plugins/library/http.js'
import moment from 'moment-timezone'

//*─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─*

global.botNumber = ''

//*─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─*

global.owner = [
  // <-- Número @s.whatsapp.net -->
  ['50256037776', '✦ 𝐌𝐚𝐡𝐢𝐫𝐮 𝐒𝐡𝐢𝐢𝐧𝐚 ✦', true],
    
 ['50244765267', 'mahiru', true],

  // <-- Número @lid -->
  ['50256037776', 'Mahiru Shiina', true],
    
['50244765267', 'shiina', true]
]

//*─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─*

global.github = {
  user: 'abrambrito6-svg',
  repo: 'mahiru-shiina',
  branch: 'main',
  token: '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'
}

global.mods = []
global.suittag = ['50244765267']
global.prems = []

//*─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─*

global.libreria = 'Baileys'
global.baileys = 'V 7.x.x'
global.languaje = 'Español'

global.vs = '1.0.0'

global.nameqr = 'Mahiru-Shiina-MD'

global.namebot = '✦ 𝐌𝐚𝐡𝐢𝐫𝐮 • 𝐒𝐡𝐢𝐢𝐧𝐚 𝐌𝐃 ✦'

global.MahiruSessions = 'MahiruSessions'
global.jadi = 'MahiruJadiBots'
global.MahiruJadibts = true

global.subbotlimitt = 22
global.baileysSocketConfig = {
  connectTimeoutMs: 45000,
  keepAliveIntervalMs: 20000,
  retryRequestDelayMs: 1500,
  defaultQueryTimeoutMs: 30000
}

// Límites de concurrencia y anti-spam interno para proteger el Event Loop bajo ráfagas.
global.messageQueueMaxConcurrency = Number(process.env.MESSAGE_QUEUE_MAX_CONCURRENCY || 8)
global.messageQueueMaxUserQueue = Number(process.env.MESSAGE_QUEUE_MAX_USER_QUEUE || 100)
global.messageQueueMaxTotalQueue = Number(process.env.MESSAGE_QUEUE_MAX_TOTAL_QUEUE || 3000)
global.messageQueueUserRateWindowMs = Number(process.env.MESSAGE_QUEUE_USER_RATE_WINDOW_MS || 10000)
global.messageQueueUserRateMax = Number(process.env.MESSAGE_QUEUE_USER_RATE_MAX || 8)
global.messageQueueChatRateWindowMs = Number(process.env.MESSAGE_QUEUE_CHAT_RATE_WINDOW_MS || 10000)
global.messageQueueChatRateMax = Number(process.env.MESSAGE_QUEUE_CHAT_RATE_MAX || 40)

//*─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─*

global.packname = '⏤͟͞ू⃪🌸 𝐌𝐚𝐡𝐢𝐫𝐮 • 𝐒𝐡𝐢𝐢𝐧𝐚 ૮(˶ᵔᵕᵔ˶)ა'

global.botname = '⋆｡˚🌸 𝗠𝗮𝗵𝗶𝗿𝘂 • 𝗦𝗵𝗶𝗶𝗻𝗮 𝗠𝗗 ✿'

global.wm = '‧˚꒰🌸꒱ ፝͜⁞𝐌͢ᴀʜɪʀᴜ • 𝐒ʜɪɪɴᴀ-𝐌𝐃✧'

global.author = 'Made By Abram'

global.dev = '⌬ Modified by Navi ⚙️'

global.textbot = '⏤͟͞ू⃪🌸 𝐌𝐚𝐡𝐢𝐫𝐮 • 𝐒𝐡𝐢𝐢𝐧𝐚 ✦ 𝗣𝗼𝘄𝗲𝗿𝗲𝗱 𝗕𝘆 Abram'

global.etiqueta = 'ˑ 𓈒 𐔌 𝐌𝐚𝐡𝐢𝐫𝐮 • 𝐒𝐡𝐢𝐢𝐧𝐚 𐦯'
//*─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─*

global.catalogo = fs.readFileSync('./plugins/catalogo.jpg')

//*─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─*

global.gp1 = 'https://chat.whatsapp.com/G0AsF8GHN4O1yH9rR3cNkf'
global.comunidad1 = 'https://chat.whatsapp.com/G2MOAkvHkYO4DXSRsLINa0'

global.correo = 'Kaelnavi@gmail.com'

global.ch = {
  ch1: '120363427643259597@newsletter'
}
//*─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─*

global.estilo = { key: { fromMe: false, participant: `0@s.whatsapp.net`, ...(false ? { remoteJid: "5219992095479-1625305606@g.us" } : {}) }, message: { orderMessage: { itemCount : -999999, status: 1, surface : 1, message: packname, orderTitle: 'Bang', thumbnail: catalogo, sellerJid: '0@s.whatsapp.net'}}}

global.getBuffer = global.getBuffer || async function getBuffer(url, options = {}) {
  try {
    const res = await axios({
      method: 'get',
      url,
      headers: {
        DNT: 1,
        'User-Agent': 'GoogleBot',
        'Upgrade-Insecure-Request': 1
      },
      ...options,
      responseType: 'arraybuffer'
    })
    return res.data
  } catch (e) {
    console.log(`Error : ${e}`)
    return null
  }
}

global.fakeIconUrls = [
  'https://i.ibb.co/JWLmf58f/5f72324efbab39c21f28416ff2dee559.jpg',
  'https://i.ibb.co/dsp2yRsP/d906d6191391b009da3583c925577a65.jpg',
  'https://i.ibb.co/Gv9Xhfxt/e44cf2be77c1d8e21bfce7e710acbcdc.jpg',
  'https://i.ibb.co/5hLq1gDg/7d53601d31ec8cac03ccf43b3af1cef1.jpg',
  'https://i.ibb.co/WNz8KRLK/6d048de92c0dbb3951184918656491db.jpg',
  'https://i.ibb.co/KpmTLXpR/9253f9fbdd76394ce8333abfd8354907-webp.webp',
  'https://i.ibb.co/PzNzY5pG/e2732d9e26f3c969da427063d3f04f68-webp.webp',
  'https://i.ibb.co/chCSn2g2/3fb1dc9aaabbef53ad70c5859bef106c.jpg'
]
//*─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─*

global.creador = 'https://wa.me/50256037776'
global.asistencia = 'https://wa.me/50256037776'

global.namechannel = '𖤐『 𝑴𝒂𝒉𝒊𝒓𝒖 • 𝑺𝒉𝒊𝒊𝒏𝒂 𝑪𝒉𝒂𝒏𝒏𝒆𝒍 』✦'
global.namechannel2 = '⟡『 𝗠𝗮𝗵𝗶𝗿𝘂 𝗦𝗵𝗶𝗶𝗻𝗮 • 𝗢𝗳𝗳𝗶𝗰𝗶𝗮𝗹 』⟡'

global.namegrupo = '𖤐『 𝑴𝒂𝒉𝒊𝒓𝒖 • 𝑺𝒉𝒊𝒊𝒏𝒂 𝑴𝑫 』𓆩⚝𓆪'
global.namecomu = '✦『 𝑴𝒂𝒉𝒊𝒓𝒖 • 𝑺𝒉𝒊𝒊𝒏𝒂 𝑪𝒐𝒎𝒎𝒖𝒏𝒊𝒕𝒚 』✦'

global.listo = '✿ *Aquí tienes ฅ^•ﻌ•^ฅ*'

global.fotoperfil = global.avatar || 'https://files.catbox.moe/drg8ds.jpg'

global.canalIdM = [
  '120363427643259597@newsletter'
]

global.canalNombreM = [
  global.namechannel
]
global.rwait = '🕒'
global.done = '✅'
global.error = '✖️'
global.msm = '⚠︎'
global.emoji = '🍨'
global.emoji2 = '🍭'
global.emoji3 = '🌺'
global.emoji4 = '💗'
global.emoji5 = '🍡'
global.emojis = global.emoji
global.wait = '⚘𖠵⃕❖𖥔 𝑪𝒂𝒓𝒈𝒂𝒏𝒅𝒐...ꪶꪾ❍̵̤̂ꫂ\n❝ 𝐴𝑔𝑢𝑎𝑟𝑑𝑒 𝑢𝑛 𝑚𝑜𝑚𝑒𝑛𝑡𝑜 ❞'

global.redesList = [global.channel, global.channel2, 'https://chat.whatsapp.com/IuulqF58r849rqJriD0kqK', global.md, global.correo].filter(Boolean)
global.redes = global.redesList[0]
global.icono = global.catalogo
global.icons = global.catalogo
global.readMore = String.fromCharCode(8206).repeat(850)
global.packsticker = global.packsticker || global.botname
global.packsticker2 = '⋆ ᴹᵃʰⁱʳᵘ ˢʰⁱⁱⁿᵃ˂'

//*─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─*

global.getRandomChannel = function getRandomChannel() {
  const ids = global.canalIdM || []
  const names = global.canalNombreM || []
  const index = Math.floor(Math.random() * Math.max(ids.length, 1))
  return { id: ids[index] || global.channel, name: names[index] || global.namechannel }
}

global.createFakeContact = function createFakeContact(sender = '0@s.whatsapp.net') {
  const number = String(sender || '0@s.whatsapp.net').split('@')[0]
  return {
    key: { participants: '0@s.whatsapp.net', remoteJid: 'status@broadcast', fromMe: false, id: 'Halo' },
    message: { contactMessage: { vcard: `BEGIN:VCARD\nVERSION:3.0\nN:Sy;Bot;;;\nFN:y\nitem1.TEL;waid=${number}:${number}\nitem1.X-ABLabel:Ponsel\nEND:VCARD` } },
    participant: '0@s.whatsapp.net'
  }
}

global.getSaludo = function getSaludo(date = new Date()) {
  const hour = date.getHours()
  if ([0, 1, 2].includes(hour)) return 'Lɪɴᴅᴀ Nᴏᴄʜᴇ 🌃'
  if ([3, 4, 5, 6, 8, 9].includes(hour)) return 'Lɪɴᴅᴀ Mᴀɴ̃ᴀɴᴀ 🌄'
  if (hour === 7) return 'Lɪɴᴅᴀ Mᴀɴ̃ᴀɴᴀ 🌅'
  if ([10, 11, 12, 13].includes(hour)) return 'Lɪɴᴅᴏ Dɪᴀ 🌤'
  if ([14, 15, 16, 17].includes(hour)) return 'Lɪɴᴅᴀ Tᴀʀᴅᴇ 🌆'
  return 'Lɪɴᴅᴀ Nᴏᴄʜᴇ 🌃'
}

global.updateMessageGlobals = async function updateMessageGlobals(m = {}, conn = {}) {
  const sender = m.sender || m.key?.participant || m.key?.remoteJid || '0@s.whatsapp.net'
  const now = new Date(Date.now() + 3600000)
  global.fkontak = global.createFakeContact(sender)
  global.ofcbot = conn.user?.jid?.split('@')[0] || conn.user?.id?.split('@')[0] || global.botNumber || ''
  global.channelRD = global.getRandomChannel()
  global.d = now
  global.locale = 'es'
  global.dia = now.toLocaleDateString(global.locale, { weekday: 'long' })
  global.fecha = now.toLocaleDateString('es', { day: 'numeric', month: 'numeric', year: 'numeric' })
  global.mes = now.toLocaleDateString('es', { month: 'long' })
  global.año = now.toLocaleDateString('es', { year: 'numeric' })
  global.tiempo = now.toLocaleString('en-US', { hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: true })
  global.emojis = [global.emoji, global.emoji2, global.emoji3, global.emoji4][Math.floor(Math.random() * 4)]
  global.redes = global.redesList[Math.floor(Math.random() * global.redesList.length)] || global.md
  global.saludo = global.getSaludo(now)
  global.nombre = m.pushName || 'Anónimo'
  global.taguser = '@' + String(sender).split('@')[0]
}

//*─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─*

const imagenes = [
  "https://i.ibb.co/Qj8bSzhF/cd5207833349b31ece636caae26a5843.jpg",
  "https://i.ibb.co/G3xcpxsH/c6cfdbc6fe8e43c43061deda90616f49-webp.webp",
  "https://i.ibb.co/LGzFhN8/e5b8bc9e97ef9375f1fb9479ee545d6d-webp.webp",
  "https://i.ibb.co/MkFqX832/8ae666df7de33669fca3ab447940094d-webp.webp",
  "https://i.ibb.co/pBGZJgFZ/858db2a667edf0b75eb6499dc8b59783.jpg",
  "https://i.ibb.co/G44Gst9f/973d839145047a60764d40b2cb415b8f-webp.webp",
  "https://i.ibb.co/jPdTVxcd/28be6fe6b33061db0a8f9defcf9a9814-webp-1.webp",
  "https://i.ibb.co/fYGv9kfc/3a1d44a65098906a1798eae003e04f26.jpg",
  "https://i.ibb.co/1x9Wn6B/9a2bcbdd525a94917e94772e5afae3f1-webp.webp",
  "https://i.ibb.co/DHBQvKrk/23157c2110459695b5aa4c0d79b5aa03-webp.webp"
]
const fallbackImage = 'https://files.catbox.moe/xh78sz.jpg'
const matchedUrl = 'https://files.catbox.moe/m9e0e2.jpg'

global.rcanal = async (textoDelMensaje, m) => {
  const randomUrl = imagenes[Math.floor(Math.random() * imagenes.length)] || fallbackImage
  let rimg

  try {
    const response = await fetch(randomUrl)
    if (response.ok) {
      rimg = Buffer.from(await response.arrayBuffer())
    } else {
      throw new Error()
    }
  } catch (error) {
    try {
      const fallbackRes = await fetch(fallbackImage)
      rimg = Buffer.from(await fallbackRes.arrayBuffer())
    } catch {
      rimg = null
    }
  }

  return {
    extendedTextMessage: {
      text: `${matchedUrl}\n\n${textoDelMensaje}`,
      matchedText: matchedUrl,
      canonicalUrl: matchedUrl,
      title: '⏤͟͞ू⃪  ̸̷͢mahiru shiina 𝐁𝐨t͟˚₊·—̳͟͞͞♡̥',
      description: '꒰  ᑲіᥱᥒ᥎ᥱᥒіძ᥆ ᥲ ⋆ ᴹᵃʰⁱʳᵘ ˢʰⁱⁱⁿᵃ ꒱',
      previewType: 'shadow',
      jpegThumbnail: rimg,
      contextInfo: {
        quotedMessage: m ? m.message : undefined,
        participant: m ? m.sender : undefined,
        stanzaId: m ? m.id : undefined,
        remoteJid: m ? m.chat : undefined,
        isForwarded: true,
        forwardingScore: 999,
        forwardedNewsletterMessageInfo: {
          newsletterJid: global.channelRD?.id || '120363427643259597@newsletter',
          newsletterName: global.channelRD?.name || '𖥔ᰔᩚ⋆｡˚ mahiru shiina 💫꒱࣭',
          serverMessageId: -1
        }
      }
    }
  }
}

global.fkontak = global.createFakeContact()
global.channelRD = global.getRandomChannel()
global.saludo = global.getSaludo()
global.nombre = 'Anónimo'
global.taguser = '@0'

//*─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─⭒─ׄ─ׅ─ׄ─*

let file = fileURLToPath(import.meta.url)
watchFile(file, () => {
  unwatchFile(file)
  console.log(chalk.redBright("Update 'settings.js'"))
  import(`${file}?update=${Date.now()}`)
})