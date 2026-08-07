function getTargetJid(m) {
  return m.mentionedJid?.[0] || m.quoted?.sender || m.quoted?.key?.participant || ''
}

function participantJid(participant = {}) {
  return participant.id || participant.jid || participant.lid || ''
}

function normalizeJid(jid = '') {
  return String(jid || '')
    .split(':')[0]
    .replace(/@s\.whatsapp\.net$/i, '')
    .replace(/@lid$/i, '')
    .replace(/\D/g, '')
}

function isSameJid(a = '', b = '') {
  const na = normalizeJid(a)
  const nb = normalizeJid(b)
  return !!(na && nb && na === nb)
}

function isAdminParticipant(participant = {}) {
  return ['admin', 'superadmin'].includes(participant.admin)
}

async function handler(m, { conn, participants = [] }) {
  const user = getTargetJid(m)
  if (!user) {
    return conn.reply(
      m.chat,
      `✧˚ ༘ ⋆｡˚ 𝑬𝒚… 𝒕𝒊𝒆𝒏𝒆𝒔 𝒒𝒖𝒆 𝒎𝒆𝒏𝒄𝒊𝒐𝒏𝒂𝒓 𝒐 𝒓𝒆𝒔𝒑𝒐𝒏𝒅𝒆𝒓 𝒂𝒍 𝒖𝒔𝒖𝒂𝒓𝒊𝒐 𝒒𝒖𝒆 𝒒𝒖𝒊𝒆𝒓𝒆𝒔 𝒆𝒙𝒑𝒖𝒍𝒔𝒂𝒓 (˶ᵔ ᵕ ᵔ˶)`,
      m
    )
  }

  let groupInfo
  try {
    groupInfo = await conn.groupMetadata(m.chat)
  } catch {
    return conn.reply(m.chat, `✧ No pude leer la info del grupo… intenta de nuevo (｡•́︿•̀｡)`, m)
  }

  const groupParticipants =
    Array.isArray(groupInfo?.participants) && groupInfo.participants.length
      ? groupInfo.participants
      : participants

  const botJid = conn.user?.jid || conn.user?.id || ''
  const targetParticipant = groupParticipants.find(p => isSameJid(participantJid(p), user))
  const ownerGroup = groupInfo.owner || `${String(m.chat).split('-')[0]}@s.whatsapp.net`
  const ownerBot = `${global.owner?.[0]?.[0] || ''}@s.whatsapp.net`

  // Si no lo encuentra en la lista, igual intentamos (a veces el cache está viejo)
  if (!targetParticipant) {
    // último intento: buscar por número en cualquier campo
    const found = groupParticipants.some(p => isSameJid(participantJid(p), user))
    if (!found) {
      // aún así intentamos expulsar si hay mention válida
      try {
        await conn.groupParticipantsUpdate(m.chat, [user], 'remove')
        return conn.reply(
          m.chat,
          `✧˚ ༘ ⋆｡˚ 𝑳𝒊𝒔𝒕𝒐\~ 𝒆𝒍 𝒖𝒔𝒖𝒂𝒓𝒊𝒐 𝒇𝒖𝒆 𝒆𝒙𝒑𝒖𝒍𝒔𝒂𝒅𝒐 𝒅𝒆𝒍 𝒈𝒓𝒖𝒑𝒐 (˶ᵔ ᵕ ᵔ˶) ✦`,
          m
        )
      } catch {
        return conn.reply(
          m.chat,
          `✧˚ ༘ ⋆｡˚ 𝑵𝒐 𝒆𝒏𝒄𝒐𝒏𝒕𝒓é 𝒂 𝒆𝒔𝒆 𝒖𝒔𝒖𝒂𝒓𝒊𝒐 𝒆𝒏 𝒆𝒍 𝒈𝒓𝒖𝒑𝒐… (｡•́︿•̀｡)\nPrueba mencionándolo otra vez o respondiendo un mensaje suyo.`,
          m
        )
      }
    }
  }

  if (isSameJid(user, botJid)) {
    return conn.reply(m.chat, `✧˚ ༘ ⋆｡˚ 𝑵𝒐 𝒎𝒆 𝒑𝒖𝒆𝒅𝒐 𝒆𝒙𝒑𝒖𝒍𝒔𝒂𝒓 𝒂 𝒎í 𝒎𝒊𝒔𝒎𝒂 𝒋𝒂𝒋𝒂 (˶ᵔ ᵕ ᵔ˶)`, m)
  }
  if (isSameJid(user, ownerGroup)) {
    return conn.reply(m.chat, `✧˚ ༘ ⋆｡˚ 𝑵𝒐 𝒑𝒖𝒆𝒅𝒐 𝒆𝒙𝒑𝒖𝒍𝒔𝒂𝒓 𝒂𝒍 𝒅𝒖𝒆ñ𝒐 𝒅𝒆𝒍 𝒈𝒓𝒖𝒑𝒐 (｡•́︿•̀｡)`, m)
  }
  if (isSameJid(user, ownerBot)) {
    return conn.reply(m.chat, `✧˚ ༘ ⋆｡˚ 𝑵𝒐 𝒑𝒖𝒆𝒅𝒐 𝒆𝒙𝒑𝒖𝒍𝒔𝒂𝒓 𝒂𝒍 𝒐𝒘𝒏𝒆𝒓 𝒅𝒆𝒍 𝒃𝒐𝒕 (｡•́︿•̀｡)`, m)
  }
  if (targetParticipant && isAdminParticipant(targetParticipant)) {
    return conn.reply(m.chat, `✧˚ ༘ ⋆｡˚ 𝑵𝒐 𝒑𝒖𝒆𝒅𝒐 𝒆𝒙𝒑𝒖𝒍𝒔𝒂𝒓 𝒂 𝒖𝒏 𝒂𝒅𝒎𝒊𝒏 𝒅𝒆𝒍 𝒈𝒓𝒖𝒑𝒐 (˶ᵔ ᵕ ᵔ˶)`, m)
  }

  try {
    await conn.groupParticipantsUpdate(m.chat, [user], 'remove')
    return conn.reply(
      m.chat,
      `✧˚ ༘ ⋆｡˚ 𝑳𝒊𝒔𝒕𝒐\~ 𝒆𝒍 𝒖𝒔𝒖𝒂𝒓𝒊𝒐 𝒇𝒖𝒆 𝒆𝒙𝒑𝒖𝒍𝒔𝒂𝒅𝒐 𝒅𝒆𝒍 𝒈𝒓𝒖𝒑𝒐 (˶ᵔ ᵕ ᵔ˶) ✦`,
      m
    )
  } catch (error) {
    console.error('[admin:kick] groupParticipantsUpdate failed', error)
    return conn.reply(
      m.chat,
      `✧˚ ༘ ⋆｡˚ 𝑼𝒑𝒔… 𝒏𝒐 𝒑𝒖𝒅𝒆 𝒆𝒙𝒑𝒖𝒍𝒔𝒂𝒓𝒍𝒐 (｡•́︿•̀｡)\n¿El bot es admin?`,
      m
    )
  }
}

handler.help = ['kick']
handler.tags = ['grupo']
handler.command = ['kick', 'echar', 'hechar', 'sacar', 'ban']
handler.admin = true
handler.group = true
handler.register = true
handler.botAdmin = true

export default handler