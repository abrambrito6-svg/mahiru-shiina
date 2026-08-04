// Auto-aceptar solicitudes de entrada al grupo
// El bot debe ser admin

function digitos(jid) {
  return String(jid || '').replace(/[^0-9]/g, '')
}

function sameUser(a, b) {
  const da = digitos(a)
  const db = digitos(b)
  if (!da || !db) return false
  // comparar por sufijo (cubre device :xx y lids raros)
  return da === db || da.endsWith(db) || db.endsWith(da)
}

function isBotAdminLocal(conn, participants) {
  try {
    if (!conn || !conn.user) return false
    const botJid = conn.user.jid || conn.user.id
    const botLid = conn.user.lid || null
    if (!Array.isArray(participants) || !participants.length) return false

    for (let i = 0; i < participants.length; i++) {
      const p = participants[i]
      const id = p.id || p.jid || p.participant || p
      const admin = p.admin
      if (!(admin === 'admin' || admin === 'superadmin')) continue
      if (sameUser(id, botJid)) return true
      if (botLid && sameUser(id, botLid)) return true
    }
    return false
  } catch (e) {
    return false
  }
}

async function ensureBotAdmin(conn, chatId, participants, isBotAdminFlag) {
  // 1) flag del router
  if (isBotAdminFlag === true) return true
  // 2) lista que trae el handler
  if (isBotAdminLocal(conn, participants)) return true
  // 3) metadata fresca
  try {
    const meta = await conn.groupMetadata(chatId)
    if (isBotAdminLocal(conn, meta.participants)) return true
  } catch (e) {}
  return false
}

function bindAutoAceptar(conn) {
  if (!conn || conn._autoAceptarHook) return
  conn._autoAceptarHook = true

  conn.ev.on('group.join-request', async function (update) {
    try {
      const jid = update.id || update.jid || update.groupJid
      if (!jid) return

      const chat = global.db && typeof global.db.getChat === 'function'
        ? global.db.getChat(jid)
        : null
      if (!chat || !chat.autoaceptar) return

      try {
        const botJid = digitos(conn.user.jid)
        const primaryBot = chat.botPrimario ? digitos(chat.botPrimario) : null
        if (primaryBot && botJid && primaryBot !== botJid && !botJid.endsWith(primaryBot) && !primaryBot.endsWith(botJid)) {
          return
        }
      } catch (e) {}

      const list = update.participants || update.requestingParticipants || []
      const users = list
        .map(function (p) {
          if (typeof p === 'string') return p
          return p.id || p.jid || p.participant || null
        })
        .filter(Boolean)

      if (!users.length) return

      let meta
      try {
        meta = await conn.groupMetadata(jid)
      } catch (e) {
        return
      }
      if (!isBotAdminLocal(conn, meta.participants)) return

      await conn.groupRequestParticipantsUpdate(jid, users, 'approve')

      const tags = users.map(function (u) {
        return '@' + String(u).split('@')[0]
      }).join(' ')

      await conn.sendMessage(jid, {
        text: '《✧》 𝗔𝘂𝘁𝗼 𝗔𝗰𝗲𝗽𝘁𝗮𝗿\n> Solicitud aceptada: ' + tags + '\n\n𝗕𝘆 𝗡𝗮𝘃𝗶',
        mentions: users
      })
    } catch (e) {
      console.error('[autoaceptar]', e && e.message ? e.message : e)
    }
  })
}

let handler = async (m, { conn, args, usedPrefix, command, isAdmin, isBotAdmin, isOwner, isROwner, participants }) => {
  if (!m.isGroup) {
    return conn.reply(m.chat, '✦ Este comando solo funciona en grupos.\n\n𝗕𝘆 𝗡𝗮𝘃𝗶', m)
  }

  bindAutoAceptar(conn)

  const prefix = typeof usedPrefix === 'string' ? usedPrefix : '#'
  const chat = global.db.getChat(m.chat)
  const cmd = String(command || '').toLowerCase()
  const botIsAdmin = await ensureBotAdmin(conn, m.chat, participants, isBotAdmin)

  // #aceptar → aceptar solicitudes pendientes ahora
  if (cmd === 'aceptar' || cmd === 'aceptarsoli' || cmd === 'approve') {
    if (!(isAdmin || isOwner || isROwner || m.fromMe)) {
      return conn.reply(m.chat, '✦ Solo admins pueden usar esto.\n\n𝗕𝘆 𝗡𝗮𝘃𝗶', m)
    }
    if (!botIsAdmin) {
      return conn.reply(m.chat, '✦ El bot necesita ser *admin* para aceptar solicitudes.\n\n𝗕𝘆 𝗡𝗮𝘃𝗶', m)
    }

    try {
      let pending = []
      if (typeof conn.groupRequestParticipantsList === 'function') {
        pending = await conn.groupRequestParticipantsList(m.chat)
      }

      const users = (pending || [])
        .map(function (p) {
          if (typeof p === 'string') return p
          return p.jid || p.id || p.participant || null
        })
        .filter(Boolean)

      const mentioned = (m.mentionedJid || []).filter(Boolean)
      const target = mentioned.length ? mentioned : users

      if (!target.length) {
        return conn.reply(m.chat, '✦ No hay solicitudes pendientes.\n\n𝗕𝘆 𝗡𝗮𝘃𝗶', m)
      }

      await conn.groupRequestParticipantsUpdate(m.chat, target, 'approve')

      const tags = target.map(function (u) {
        return '@' + String(u).split('@')[0]
      }).join(' ')

      return conn.reply(
        m.chat,
        '《✧》 𝗦𝗼𝗹𝗶𝗰𝗶𝘁𝘂𝗱𝗲𝘀 𝗮𝗰𝗲𝗽𝘁𝗮𝗱𝗮𝘀\n> ' + tags + '\n\n𝗕𝘆 𝗡𝗮𝘃𝗶',
        m,
        { mentions: target }
      )
    } catch (e) {
      console.error('[aceptar]', e)
      return conn.reply(
        m.chat,
        '✦ No pude aceptar.\n> ' + (e && e.message ? e.message : e) + '\n\n𝗕𝘆 𝗡𝗮𝘃𝗶',
        m
      )
    }
  }

  // #autoaceptar on/off
  if (!(isAdmin || isOwner || isROwner || m.fromMe)) {
    return conn.reply(m.chat, '✦ Solo admins pueden usar esto.\n\n𝗕𝘆 𝗡𝗮𝘃𝗶', m)
  }

  const opt = (args[0] || '').toLowerCase()

  if (opt === 'on' || opt === 'enable' || opt === '1' || opt === 'activar') {
    if (!botIsAdmin) {
      return conn.reply(m.chat, '✦ El bot necesita ser *admin*.\n\n𝗕𝘆 𝗡𝗮𝘃𝗶', m)
    }
    chat.autoaceptar = true
    if (typeof global.db.setChat === 'function') global.db.setChat(m.chat, chat)
    return conn.reply(
      m.chat,
      '《✧》 𝗔𝘂𝘁𝗼 𝗔𝗰𝗲𝗽𝘁𝗮𝗿 › *ON*\n> Las solicitudes de entrada se aceptaran solas.\n\n𝗕𝘆 𝗡𝗮𝘃𝗶',
      m
    )
  }

  if (opt === 'off' || opt === 'disable' || opt === '0' || opt === 'desactivar') {
    chat.autoaceptar = false
    if (typeof global.db.setChat === 'function') global.db.setChat(m.chat, chat)
    return conn.reply(
      m.chat,
      '《✧》 𝗔𝘂𝘁𝗼 𝗔𝗰𝗲𝗽𝘁𝗮𝗿 › *OFF*\n\n𝗕𝘆 𝗡𝗮𝘃𝗶',
      m
    )
  }

  const estado = chat.autoaceptar ? 'ON' : 'OFF'
  return conn.reply(
    m.chat,
    '《✧》 𝗔𝘂𝘁𝗼 𝗔𝗰𝗲𝗽𝘁𝗮𝗿\n\n> Estado › *' + estado + '*\n> Bot admin › *' + (botIsAdmin ? 'Sí' : 'No') + '*\n\n> *' + prefix + 'autoaceptar on*\n> *' + prefix + 'autoaceptar off*\n> *' + prefix + 'aceptar* › aceptar pendientes ahora\n\n𝗕𝘆 𝗡𝗮𝘃𝗶',
    m
  )
}

export async function before(m, { conn }) {
  bindAutoAceptar(conn)
  return true
}

handler.help = ['autoaceptar on/off', 'aceptar']
handler.tags = ['group']
handler.command = ['autoaceptar', 'autoacept', 'aceptar', 'aceptarsoli', 'approve']
handler.group = true
handler.register = true

export default handler
