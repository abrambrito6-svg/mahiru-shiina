import path from 'path'
import fs from 'fs'
import axios from '../../library/http.js'
import { prepareWAMessageMedia, generateWAMessageFromContent, proto } from '@whiskeysockets/baileys'
import { enqueueMediaJob, getMediaQueueConnection } from '../../library/queue.js'
import { assertRemoteFileSize, replyIfMediaTooLarge } from '../../library/media-size.js'

const tiktokRegex = /^(https?:\/\/)?(www\.|vm\.|vt\.|m\.|t\.)?tiktok\.com\/.+/i
const CACHE_TTL = 12 * 60 * 1000
const MAX_RESULTS = 5

function getCache() {
  if (!global._ttCache) global._ttCache = new Map()
  return global._ttCache
}
function pruneCache() {
  const c = getCache()
  const now = Date.now()
  for (const [k, v] of c.entries()) if (!v.expires || v.expires < now) c.delete(k)
}
function shortId() { return Math.random().toString(36).slice(2, 9) }
function safeReact(m, e) { try { if (m?.react) return m.react(e).catch(()=>{}) } catch {} }
const formatDate = ts => new Date(Number(ts||0)*1000).toLocaleString('es-ES',{timeZone:'America/Mexico_City'})
const caption = r => `❀ 《✧》 𝗧𝗶𝗸𝗧𝗼𝗸 𝗗𝗟 (•ө•)♡\n\n✿ 𝗧𝗶𝘁𝘂𝗹𝗼: ${r.title||'✧ Sin titulo ✧'} (๑♡⌓♡๑)\n✿ 𝗔𝘂𝘁𝗼𝗿: ${r.author?.nickname||'Desconocido'}\n✿ 𝗗𝘂𝗿𝗮𝗰𝗶𝗼𝗻: ${r.duration||0}s\n✿ 𝗩𝗶𝘀𝘁𝗮𝘀: ${r.play_count||0}\n✿ 𝗟𝗶𝗸𝗲𝘀: ${r.digg_count||0}\n❀ 𝗙𝗲𝗰𝗵𝗮: ${formatDate(r.create_time)}\n\n> By Navi871`

const searchTikTok = async keywords => {
  const { data } = await axios.post('https://www.tikwm.com/api/feed/search', new URLSearchParams({ keywords, count: '10', cursor: '0', HD: '1' }), {
    timeout: 15000,
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Cookie: 'current_language=en', 'User-Agent': 'Mozilla/5.0' }
  })
  return (data?.data?.videos || []).filter(v => v.play)
}
async function tiktokdl(url) { const { data } = await axios.get(`https://www.tikwm.com/api/?url=${encodeURIComponent(url)}&hd=1`); return data }

async function sendTTButtons(m, conn, entry, prefix) {
  pruneCache()
  const key = shortId()
  getCache().set(key, { ...entry, expires: Date.now() + CACHE_TTL })

  let thumbMsg = null
  try {
    const media = await prepareWAMessageMedia({ image: { url: 'https://files.catbox.moe/xh78sz.jpg' } }, { upload: conn.waUploadToServer })
    thumbMsg = media.imageMessage
  } catch {}

  const body = `❀ 𝗘𝗻𝗰𝗼𝗻𝘁𝗿𝗲 𝘁𝘂 𝘃𝗶𝗱𝗲𝗼 (˶ᵔ ᵕ ᵔ˶)♡\n\n✿ ${String(entry.title||'TikTok').slice(0,60)}\n✿ 𝗔𝘂𝘁𝗼𝗿: ${entry.author?.nickname||'Desconocido'}\n\n> 𝗘𝗹𝗶𝗴𝗲 𝗾𝘂𝗲 𝗾𝘂𝗶𝗲𝗿𝗲𝘀 𝗯𝗮𝗷𝗮𝗿 abajo (๑♡⌓♡๑)`

  const buttons = [
    { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '📹 𝗩𝗶𝗱𝗲𝗼', id: `${prefix}ttvid ${key}` }) },
    { name: 'quick_reply', buttonParamsJson: JSON.stringify({ display_text: '🎧 𝗔𝘂𝗱𝗶𝗼', id: `${prefix}ttmp3 ${key}` }) }
  ]

  const interactive = proto.Message.InteractiveMessage.fromObject({
    header: proto.Message.InteractiveMessage.Header.fromObject({ title: '', hasMediaAttachment: !!thumbMsg, ...(thumbMsg?{imageMessage:thumbMsg}:{}) }),
    body: proto.Message.InteractiveMessage.Body.fromObject({ text: body }),
    footer: proto.Message.InteractiveMessage.Footer.fromObject({ text: 'By Navi871 • TT DL' }),
    nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({ buttons, messageParamsJson: JSON.stringify({ version: 1 }) })
  })

  const msg = generateWAMessageFromContent(m.chat, { viewOnceMessage: { message: { messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 }, interactiveMessage: interactive } } }, { userJid: conn.user.jid, quoted: m })
  await conn.relayMessage(m.chat, msg.message, { messageId: msg.key.id })
}

let handler = async (m, { conn, args, usedPrefix, command }) => {
  const prefix = usedPrefix || '#'
  const cmd = (command||'').toLowerCase()
  const input = args.join(' ').trim()
  pruneCache()

  // subcomandos por boton
  if (cmd === 'ttselect') {
    const entry = getCache().get(input)
    if (!entry) return conn.reply(m.chat, '❀ 𝗘𝘅𝗽𝗶𝗿𝗼 (•ө•)♡ vuelve a buscar `tt edit`', m)
    return sendTTButtons(m, conn, entry, prefix)
  }

  if (cmd === 'ttvid') {
    const entry = getCache().get(input)
    if (!entry) return conn.reply(m.chat, '❀ 𝗘𝘅𝗽𝗶𝗿𝗼 w, busca de nuevo', m)
    await safeReact(m, '⌛')
    if (entry.url && tiktokRegex.test(entry.url)) {
      const payload = await global.rcanal?.(`_💌 @${m.sender.split('@')[0]} ᩭ✎ Enviando Video (˶ᵔ ᵕ ᵔ˶)♡_`, m)
      if (payload) await conn.relayMessage(m.chat, payload, {})
      return enqueueMediaJob('tiktok', { chat: m.chat, url: entry.url, message: { key: m.key, message: m.message, sender: m.sender, chat: m.chat } }, { conn })
    }
    try {
      await assertRemoteFileSize(entry.play, { label: 'video de TikTok' })
      const { data: video } = await axios.get(entry.play, { responseType: 'arraybuffer', timeout: 30000 })
      await conn.sendMessage(m.chat, { video: Buffer.from(video), mimetype: 'video/mp4', fileName: 'tiktok.mp4', caption: caption(entry) }, { quoted: m })
      await safeReact(m, '🌸')
    } catch (e) { console.error(e); if (await replyIfMediaTooLarge(conn,m.chat,e,m,{label:'video de TikTok'})) return; await conn.reply(m.chat, `❌ Error: ${e.message}`, m) }
    return
  }

  if (cmd === 'ttmp3' || cmd === 'ttaud') {
    const entry = getCache().get(input)
    if (!entry) return conn.reply(m.chat, '❀ 𝗘𝘅𝗽𝗶𝗿𝗼 w, busca de nuevo', m)
    await safeReact(m, '⌛')
    try {
      let audioUrl = entry.music || entry.audio
      if (!audioUrl && entry.url) {
        const d2 = await fetch(`https://eliasar-yt-api.vercel.app/api/search/tiktok?query=${encodeURIComponent(entry.url)}`)
        const dp = await d2.json()
        audioUrl = dp.results?.audio
      } else if (!audioUrl && entry.play) {
        const d2 = await fetch(`https://eliasar-yt-api.vercel.app/api/search/tiktok?query=${encodeURIComponent(entry.play)}`)
        const dp = await d2.json()
        audioUrl = dp.results?.audio
      }
      if (!audioUrl) throw new Error('No se pudo sacar el audio (๑♡⌓♡๑)')
      await conn.sendMessage(m.chat, { audio: { url: audioUrl }, mimetype: 'audio/mp4', fileName: 'ttbyNavi.mp3' }, { quoted: m })
      await safeReact(m, '✅')
    } catch (e) { await conn.reply(m.chat, `❌ Error audio: ${e.message}`, m) }
    return
  }

  // comando principal
  if (!input) return conn.reply(m.chat, `❀ 《✧》 𝗧𝗜𝗞𝗧𝗢𝗞 𝗗𝗟 ❀\n\n✿ 𝗨𝘀𝗼: *${prefix}tt <link o texto>*\n✿ 𝗘𝗷: *${prefix}tt https://vm.tiktok.com/ZM6...*\n✿ 𝗘𝗷: *${prefix}tt edit de cr7* (˶ᵔ ᵕ ᵔ˶)♡`, m)

  try {
    if (tiktokRegex.test(input)) {
      const entry = { url: input, title: 'TikTok Link', author: { nickname: 'TikTok' }, play: input }
      return sendTTButtons(m, conn, entry, prefix)
    }

    await safeReact(m, '🕒')
    const results = await searchTikTok(input)
    if (!results.length) return conn.reply(m.chat, '❀ No encontré nada w (•ө•)♡', m)

    const sliced = results.slice(0, MAX_RESULTS)
    const sections = [{
      title: '❀ Resultados kawaii ❀',
      rows: sliced.map(r => {
        const k = shortId()
        getCache().set(k, { ...r, author: r.author||{}, expires: Date.now()+CACHE_TTL })
        return { title: String(r.title||'Sin titulo').slice(0,35), description: `✿ ${r.author?.nickname||'Desconocido'} • ${r.digg_count||0} likes (๑♡⌓♡๑)`, id: `${prefix}ttselect ${k}` }
      })
    }]

    let thumb = null
    try { const med = await prepareWAMessageMedia({ image: { url: 'https://files.catbox.moe/xh78sz.jpg' } }, { upload: conn.waUploadToServer }); thumb = med.imageMessage } catch {}

    const body = `❀ 《✧》 𝗧𝗜𝗞𝗧𝗢𝗞 𝗦𝗘𝗔𝗥𝗖𝗛 ❀\n\n✿ 𝗕𝘂𝘀𝗾𝘂𝗲𝗱𝗮: *${input}*\n✿ 𝗘𝗻𝗰𝗼𝗻𝘁𝗿𝗮𝗱𝗼𝘀: ${sliced.length} videos\n\n> 𝗧𝗼𝗰𝗮 𝗮𝗯𝗮𝗷𝗼 𝗽𝗮𝗿𝗮 𝘃𝗲𝗿 𝗹𝗼𝘀 5 (˶ᵔ ᵕ ᵔ˶)♡`

    const buttons = [{ name: 'single_select', buttonParamsJson: JSON.stringify({ title: '✦ Ver 5 resultados', sections }) }]

    const interactive = proto.Message.InteractiveMessage.fromObject({
      header: proto.Message.InteractiveMessage.Header.fromObject({ title: '', hasMediaAttachment: !!thumb, ...(thumb?{imageMessage:thumb}:{}) }),
      body: proto.Message.InteractiveMessage.Body.fromObject({ text: body }),
      footer: proto.Message.InteractiveMessage.Footer.fromObject({ text: 'By Navi871 • usa los botones' }),
      nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({ buttons, messageParamsJson: JSON.stringify({ version: 1 }) })
    })

    const msg = generateWAMessageFromContent(m.chat, { viewOnceMessage: { message: { messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 }, interactiveMessage: interactive } } }, { userJid: conn.user.jid, quoted: m })
    await conn.relayMessage(m.chat, msg.message, { messageId: msg.key.id })
    await safeReact(m, '🌸')

  } catch (e) {
    console.error(e)
    if (await replyIfMediaTooLarge(conn,m.chat,e,m,{label:'video de TikTok'})) return
    await conn.reply(m.chat, `❌ Error: ${e.message}`, m)
  }
}

handler.help = ['tiktok','tt'].map(v=>`${v} <link|texto>`)
handler.tags = ['descargas']
handler.command = ['tiktok','tt','tiktokdl','ttdl','tiktoksearch','ttsearch','ttvid','ttmp3','ttselect','ttaud']
handler.group = true
handler.register = true
export default handler

if (!global.queueHandlers) global.queueHandlers = new Map()
global.queueHandlers.set('tiktok', async data => {
  const conn = getMediaQueueConnection()
  const m = data.message
  try {
    const result = (await tiktokdl(data.url))?.data
    if (!result?.play) return conn.reply(data.chat, '❀ No pude obtener el video w (•ө•)♡', m)
    await assertRemoteFileSize(result.play, { label: 'video de TikTok' })
    await conn.sendFile(data.chat, result.play, 'tiktok.mp4', caption(result), m)
    await conn.sendMessage(data.chat, { react: { text: '🌸', key: m.key } })
  } catch (error) {
    console.error(error)
    if (await replyIfMediaTooLarge(conn,data.chat,error,m,{label:'video de TikTok'})) return
    return conn.reply(data.chat, `❌ Error: ${error.message}`, m)
  }
})