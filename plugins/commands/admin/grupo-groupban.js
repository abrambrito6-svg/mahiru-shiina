function normalizeBotJid(conn) {
  const raw = conn?.user?.jid || conn?.user?.id || ''
  return String(raw).split(':')[0]
}

function getChat(chatId) {
  const chat = global.db?.getChat?.(chatId) || global.db?.data?.chats?.[chatId] || {}
  if (!global.db?.data?.chats) {
    if (global.db?.data) global.db.data.chats = {}
  }
  if (global.db?.data?.chats && !global.db.data.chats[chatId]) {
    global.db.data.chats[chatId] = chat
  }
  return chat
}

function setBotBanned(chat, botJid, banned) {
  // Formato objeto: { "521xxx@s.whatsapp.net": true }
  if (!chat.bannedBots || typeof chat.bannedBots !== 'object' || Array.isArray(chat.bannedBots)) {
    chat.bannedBots = {}
  }
  const key = String(botJid || '')
  if (!key) return

  if (banned) chat.bannedBots[key] = true
  else delete chat.bannedBots[key]

  // Compatibilidad por si el handler también mira estos campos
  chat.isBanned = Object.keys(chat.bannedBots).length > 0 ? chat.isBanned : chat.isBanned
}
function senderNumber(jid = '') {
  return String(jid || '').split('@')[0].split(':')[0].replace(/\D/g, '')
}

function isOwnerOfThisBot(conn, sender, isOwner, isROwner) {
  // Dueños del bot principal
  if (isOwner || isROwner) return true

  const senderNum = senderNumber(sender)
  const botNum = senderNumber(conn?.user?.jid || conn?.user?.id)

  // Dueño del Sub-Bot = misma cuenta que vinculó (mismo número)
  if (senderNum && botNum && senderNum === botNum) return true

  // Por si el jadibot guarda el dueño en la conexión
  const extra = [conn?.subOwner, conn?.owner].filter(Boolean)
  for (const jid of extra) {
    if (senderNumber(jid) === senderNum) return true
  }

  return false
}

 let handler = async (m, { conn, args, command, isOwner, isROwner }) => {
  if (!m.isGroup) {
    return m.reply(`✧˚ ༘ ⋆｡˚ Este comando solo funciona en *grupos* (˶ᵔ ᵕ ᵔ˶)`)
  }

  if (!isOwnerOfThisBot(conn, m.sender, isOwner, isROwner)) {
    return m.reply(
      `✧˚ ༘ ⋆｡˚ Este comando solo lo puede usar el *dueño del Sub-Bot* (｡•́︿•̀｡)\n` +
      `No está disponible para miembros normales.`
    )
  }

  // ... resto igual (on/off)
  // Opcional: solo permitir desde sub-bots (no desde el principal)
  // Si también quieres usarlo en el bot principal, comenta este bloque
  /*
  if (!isSubBotConnection(conn) && !isROwner) {
    return m.reply(`✧˚ ༘ ⋆｡˚ Este comando está pensado para *Sub-Bots* (˶ᵔ ᵕ ᵔ˶)`)
  }
  */

  const option = String(args[0] || '').toLowerCase()
  if (!['on', 'off', 'activar', 'desactivar', '1', '0'].includes(option)) {
    return m.reply(
      `✧˚ ༘ ⋆｡˚ Uso correcto:\n\n` +
      `✦ *${command} on* — ignorar este grupo\n` +
      `✦ *${command} off* — volver a responder aquí\n\n` +
      `Solo afecta *este grupo* y *este bot*.`
    )
  }

  const enable = ['on', 'activar', '1'].includes(option)
  const botJid = normalizeBotJid(conn)
  const chat = getChat(m.chat)

  setBotBanned(chat, botJid, enable)

  try {
    global.db?.updateChat?.(m.chat, chat)
    await global.db?.write?.()
  } catch (e) {
    console.error('[groupban] save', e)
  }

  if (enable) {
    return m.reply(
      `✧˚ ༘ ⋆｡˚ *GroupBan activado* en este grupo ✦\n\n` +
      `Este bot ya no responderá aquí.\n` +
      `En otros grupos seguirá normal.\n\n` +
      `Para reactivar:\n*${command} off*`
    )
  }

  return m.reply(
    `✧˚ ༘ ⋆｡˚ *GroupBan desactivado* ✦\n\n` +
    `Este bot volvió a estar activo en este grupo (˶ᵔ ᵕ ᵔ˶)`
  )
}

handler.help = ['groupban on/off']
handler.tags = ['grupo']
handler.command = ['groupban', 'bangroup', 'baneargrupo']
handler.group = true

export default handler