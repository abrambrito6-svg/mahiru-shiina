import { promises as fs } from 'fs'
import path from 'path'
import ws from 'ws'
import { prepareWAMessageMedia, generateWAMessageFromContent, proto } from '@whiskeysockets/baileys'

const BANNER = 'https://files.catbox.moe/xh78sz.jpg'

function digits(jid) {
  return String(jid || '').replace(/[^0-9]/g, '')
}

function jadiRoot() {
  return path.join(process.cwd(), global.jadi || 'MahiruJadiBots')
}

function listActiveSubs() {
  if (!Array.isArray(global.conns)) return []
  return global.conns.filter(function (c) {
    try {
      if (!c || !c.user) return false
      const state = c.ws && c.ws.socket ? c.ws.socket.readyState : null
      if (state === ws.CLOSED || state === 3) return false
      return true
    } catch (e) {
      return false
    }
  })
}

function findSubByNumber(num) {
  const target = digits(num)
  if (!target) return null
  const list = listActiveSubs()
  for (let i = 0; i < list.length; i++) {
    const jid = list[i].user.jid || list[i].user.id || ''
    if (digits(jid) === target || digits(jid).endsWith(target) || target.endsWith(digits(jid))) {
      return list[i]
    }
  }
  return null
}

async function deleteSessionFolder(num) {
  const root = jadiRoot()
  const folder = path.join(root, digits(num))
  try {
    await fs.rm(folder, { recursive: true, force: true })
    return true
  } catch (e) {
    // intentar variantes
    try {
      const entries = await fs.readdir(root)
      for (let i = 0; i < entries.length; i++) {
        if (digits(entries[i]) === digits(num) || entries[i].includes(digits(num))) {
          await fs.rm(path.join(root, entries[i]), { recursive: true, force: true })
          return true
        }
      }
    } catch (e2) {}
    return false
  }
}

async function killSub(sub) {
  const jid = sub.user && (sub.user.jid || sub.user.id)
  const num = digits(jid)

  try {
    if (typeof sub.logout === 'function') await sub.logout()
  } catch (e) {}
  try {
    sub.ws && sub.ws.close && sub.ws.close()
  } catch (e) {}
  try {
    sub.ev && sub.ev.removeAllListeners && sub.ev.removeAllListeners()
  } catch (e) {}

  if (Array.isArray(global.conns)) {
    global.conns = global.conns.filter(function (c) {
      if (!c || !c.user) return c !== sub
      const id = c.user.jid || c.user.id || ''
      return digits(id) !== num
    })
  }

  await deleteSessionFolder(num)
  return num
}

function uptimeText(sub) {
  if (!sub.uptime) return 'N/A'
  let ms = Date.now() - sub.uptime
  if (ms < 1000) return 'recien'
  let s = Math.floor(ms / 1000)
  let m = Math.floor(s / 60)
  let h = Math.floor(m / 60)
  let d = Math.floor(h / 24)
  s %= 60
  m %= 60
  h %= 24
  const parts = []
  if (d) parts.push(d + 'd')
  if (h) parts.push(h + 'h')
  if (m) parts.push(m + 'm')
  if (s && parts.length < 2) parts.push(s + 's')
  return parts.join(' ') || '0s'
}

let handler = async (m, { conn, args, usedPrefix, command, isOwner, isROwner }) => {
  const prefix = typeof usedPrefix === 'string' ? usedPrefix : '#'

  if (!(isOwner || isROwner || m.fromMe)) {
    return conn.reply(m.chat, '✦ Solo el owner puede usar esto.\n\nBy Navi', m)
  }

  // Solo desde bot principal
  try {
    const mainJid = global.conn && global.conn.user ? global.conn.user.jid : null
    const thisJid = conn.user && conn.user.jid
    if (mainJid && thisJid && digits(mainJid) !== digits(thisJid)) {
      return conn.reply(m.chat, '✦ Usa este comando desde el *bot principal*.\n\nBy Navi', m)
    }
  } catch (e) {}

  const arg0 = (args[0] || '').trim()

  // Confirmacion / seleccion: #delsub 502xxxx  o  id del boton delsubkill:502xxxx
  let targetNum = ''
  if (arg0) {
    if (arg0.startsWith('delsubkill:')) targetNum = digits(arg0.split(':')[1])
    else targetNum = digits(arg0)
  }

  if (targetNum) {
    const sub = findSubByNumber(targetNum)
    // Aunque no este activo, borrar carpeta de sesion
    if (sub) {
      const num = await killSub(sub)
      return conn.reply(
        m.chat,
        '✦ Sub-bot eliminado\n> Numero › *' + num + '*\n> Sesion borrada y desconectado.\n\nBy Navi',
        m
      )
    }

    const deleted = await deleteSessionFolder(targetNum)
    if (deleted) {
      return conn.reply(
        m.chat,
        '✦ Sesion eliminada\n> Numero › *' + targetNum + '*\n> No estaba conectado, pero se borro la carpeta.\n\nBy Navi',
        m
      )
    }
    return conn.reply(
      m.chat,
      '✦ No encontre sub-bot ni sesion para *' + targetNum + '*\n\nBy Navi',
      m
    )
  }

  // Lista interactiva
  const users = listActiveSubs()

  if (!users.length) {
    return conn.reply(m.chat, '✦ No hay sub-bots conectados.\n\nBy Navi', m)
  }

  const rows = users.map(function (v, i) {
    const num = digits(v.user.jid || v.user.id)
    const nombre = v.user.name || 'Sin nombre'
    const up = uptimeText(v)
    return {
      title: (i + 1) + '. +' + num,
      description: nombre + ' · activo ' + up,
      id: prefix + 'delsub delsubkill:' + num
    }
  })

  const sections = [{
    title: 'Sub-bots conectados (' + users.length + ')',
    rows: rows
  }]

  const body =
    '✦ Eliminar Sub-Bot\n\n' +
    '> Selecciona el numero para borrar su sesion.\n' +
    '> Esto desconecta el bot y elimina la carpeta.\n' +
    '> Total › *' + users.length + '*\n\n' +
    'By Navi'

  try {
    const media = await prepareWAMessageMedia(
      { image: { url: BANNER } },
      { upload: conn.waUploadToServer }
    )

    const interactiveMessage = proto.Message.InteractiveMessage.fromObject({
      header: proto.Message.InteractiveMessage.Header.fromObject({
        title: '',
        hasMediaAttachment: true,
        imageMessage: media.imageMessage
      }),
      body: proto.Message.InteractiveMessage.Body.fromObject({ text: body }),
      footer: proto.Message.InteractiveMessage.Footer.fromObject({
        text: 'Owner only · By Navi'
      }),
      nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
        buttons: [
          {
            name: 'single_select',
            buttonParamsJson: JSON.stringify({
              title: '✦ Elegir sub-bot',
              sections: sections
            })
          }
        ],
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
      { userJid: conn.user.jid, quoted: m }
    )

    await conn.relayMessage(m.chat, msgi.message, { messageId: msgi.key.id })
  } catch (e) {
    // Fallback texto
    console.error('[delsub]', e)
    const lista = users.map(function (v, i) {
      return '> ' + (i + 1) + '. +' + digits(v.user.jid) + ' · ' + (v.user.name || '')
    }).join('\n')
    return conn.reply(
      m.chat,
      '✦ Sub-bots conectados\n' + lista + '\n\n> Usa: *' + prefix + 'delsub <numero>*\n\nBy Navi',
      m
    )
  }
}

handler.help = ['delsub', 'subbotdel']
handler.tags = ['owner']
handler.command = ['delsub', 'subbotdel', 'delsubbot', 'eliminarsub']
handler.rowner = true
handler.owner = true

export default handler
