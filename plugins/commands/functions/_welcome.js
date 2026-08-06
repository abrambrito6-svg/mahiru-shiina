import { WAMessageStubType } from '@whiskeysockets/baileys'

const newsletterJid = '120363427643259597@newsletter'
const newsletterName = '⋆｡˚ 𝗠𝗮𝗵𝗶𝗿𝘂 • 𝗦𝗵𝗶𝗶𝗻𝗮 ✧'

const CANAL = 'https://whatsapp.com/channel/0029Vb88DAM0G0XiQes3K42c'
const COMUNIDAD = 'https://chat.whatsapp.com/DmJuFZyRl01FiDrlghlp77'

const AUDIO_WELCOME = 'https://files.catbox.moe/k01h40.mp4'
const AUDIO_GOODBYE = 'https://files.catbox.moe/eb1v0p.mp3'

function normalizeMentionJid(value) {
  if (!value) return null
  if (typeof value === 'object') value = value.id || value.jid || value.phoneNumber || value.lid || ''
  let text = String(value).trim()
  if (!text) return null
  if (text.startsWith('{')) {
    try {
      const parsed = JSON.parse(text)
      text = parsed.id || parsed.jid || parsed.phoneNumber || parsed.lid || text
    } catch (e) {}
  }
  text = String(text).replace(/^@/, '').trim()
  if (/^\d+$/.test(text)) return text + '@s.whatsapp.net'
  if (/^\d+@(?:s\.whatsapp\.net|lid)$/.test(text)) return text
  return text.includes('@') ? text : null
}

function mentionLabel(jid) {
  const normalized = normalizeMentionJid(jid)
  return normalized ? '@' + normalized.split('@')[0].split(':')[0] : '@usuario'
}

export async function before(m, { conn, participants, groupMetadata }) {
  if (!m.messageStubType || !m.isGroup) return true
  const chat = global.db.getChat(m.chat)
  if (!chat || !chat.welcome) return true

  const botJid = conn.user.jid.split('@')[0]
  const primaryBot = chat.botPrimario ? chat.botPrimario.split('@')[0] : null
  if (primaryBot && botJid !== primaryBot) return true

  const isWelcome = [
    WAMessageStubType.GROUP_PARTICIPANT_ADD,
    WAMessageStubType.GROUP_PARTICIPANT_INVITE,
    27,
    31
  ].includes(m.messageStubType)

  const isBye = [
    WAMessageStubType.GROUP_PARTICIPANT_REMOVE,
    WAMessageStubType.GROUP_PARTICIPANT_LEAVE,
    28,
    32
  ].includes(m.messageStubType)

  if (!isWelcome && !isBye) return true

  const usuariosAfectados =
    m.messageStubParameters && m.messageStubParameters.length > 0
      ? m.messageStubParameters
      : [m.sender]

  for (let userId of usuariosAfectados) {
    if (!userId) continue
    const targetJid = normalizeMentionJid(userId) || normalizeMentionJid(m.sender)
    if (!targetJid) continue

    try {
      const pp = await conn.profilePictureUrl(targetJid, 'image').catch(function () {
        return 'https://files.catbox.moe/xh78sz.jpg'
      })
      const username = mentionLabel(targetJid)
      const groupName = (groupMetadata && groupMetadata.subject) || 'este grupo'
      const desc = (groupMetadata && groupMetadata.desc && groupMetadata.desc.toString()) || 'Sin descripcion'
      const groupSize =
        (groupMetadata && groupMetadata.participants && groupMetadata.participants.length) ||
        (participants && participants.length) ||
        0
      const fecha = new Date().toLocaleDateString('es-ES', {
        timeZone: 'America/Santo_Domingo',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      })

      if (isWelcome) {
        let text
        if (chat.welcomeText) {
          text = chat.welcomeText
            .replace(/@user/g, username)
            .replace(/@subject/g, groupName)
            .replace(/@desc/g, desc)
        } else {
          text = (
`《✧》 𝗪𝗲𝗹𝗰𝗼𝗺𝗲
✿ 𝗛𝗼𝗹𝗮 ${username}

> Grupo › *${groupName}*
> Miembros › *${groupSize}*
> Fecha › ${fecha}

> \( {String(desc).slice(0, 120)} \){String(desc).length > 120 ? '...' : ''}

《✧》 𝗟𝗶𝗻𝗸𝘀
> Canal › ${CANAL}
> Comunidad › ${COMUNIDAD}

✿ Bienvenido, no hagas desmadre`
          ).trim()
        }

        await conn.sendMessage(
          m.chat,
          {
            image: { url: pp },
            caption: text,
            contextInfo: {
              mentionedJid: [targetJid],
              isForwarded: true,
              forwardingScore: 9999999,
              forwardedNewsletterMessageInfo: {
                newsletterJid: newsletterJid,
                newsletterName: newsletterName,
                serverMessageId: -1
              }
            }
          },
          { quoted: null }
        )

        await conn.sendMessage(m.chat, {
          audio: { url: AUDIO_WELCOME },
          mimetype: 'audio/mp4',
          ptt: true
        })
      } else if (isBye) {
        let text
        if (chat.byeText) {
          text = chat.byeText
            .replace(/@user/g, username)
            .replace(/@subject/g, groupName)
        } else {
          text = (
`《✧》 𝗚𝗼𝗼𝗱𝗯𝘆𝗲
✿ ${username} se fue

> Grupo › *${groupName}*
> Miembros › *${groupSize}*
> Fecha › ${fecha}

《✧》 𝗟𝗶𝗻𝗸𝘀
> Canal › ${CANAL}
> Comunidad › ${COMUNIDAD}

✿ Hasta luego`
          ).trim()
        }

        await conn.sendMessage(
          m.chat,
          {
            image: { url: pp },
            caption: text,
            contextInfo: {
              mentionedJid: [targetJid],
              isForwarded: true,
              forwardingScore: 9999999,
              forwardedNewsletterMessageInfo: {
                newsletterJid: newsletterJid,
                newsletterName: newsletterName,
                serverMessageId: -1
              }
            }
          },
          { quoted: null }
        )

        await conn.sendMessage(m.chat, {
          audio: { url: AUDIO_GOODBYE },
          mimetype: 'audio/mpeg',
          ptt: true
        })
      }
    } catch (error) {
      console.error(error && error.message ? error.message : error)
    }
  }
}

export default { before }