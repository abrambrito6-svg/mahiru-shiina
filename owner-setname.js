import fs from 'fs'
import path from 'path'

const NAMES_DIR = path.join(process.cwd(), 'plugins', 'botnames')
const DEFAULT_NAME = 'Mahiru'

function safeJid(jid) {
  return String(jid || 'bot').replace(/[^a-z0-9]/gi, '_')
}

function botKey(conn) {
  try {
    return (conn.user && (conn.user.jid || conn.user.id)) || 'bot'
  } catch (e) {
    return 'bot'
  }
}

function namePath(jid) {
  return path.join(NAMES_DIR, safeJid(jid) + '.txt')
}

export function getBotDisplayName(conn) {
  try {
    const jid = botKey(conn)
    // 1) archivo por bot
    const file = namePath(jid)
    if (fs.existsSync(file)) {
      const t = fs.readFileSync(file, 'utf8').trim()
      if (t) return t
    }
    // 2) settings db
    if (global.db && typeof global.db.get === 'function') {
      const st = global.db.get('settings', jid) || {}
      if (st.botName) return String(st.botName)
    }
    // 3) nombre de WA del bot
    if (conn.user && conn.user.name) return String(conn.user.name)
  } catch (e) {}
  return DEFAULT_NAME
}

function saveBotName(conn, newName) {
  if (!fs.existsSync(NAMES_DIR)) {
    fs.mkdirSync(NAMES_DIR, { recursive: true })
  }
  const jid = botKey(conn)
  fs.writeFileSync(namePath(jid), newName, 'utf8')

  if (global.db && typeof global.db.get === 'function') {
    const st = global.db.get('settings', jid) || {}
    st.botName = newName
    if (typeof global.db.set === 'function') {
      global.db.set('settings', jid, st)
    }
  }

  // cache en memoria por jid
  if (!global._botNames) global._botNames = new Map()
  global._botNames.set(jid, newName)
}

let handler = async (m, { conn, text, usedPrefix, command, isOwner, isROwner }) => {
  const prefix = typeof usedPrefix === 'string' ? usedPrefix : '#'

  // Solo dueño / rowner / el mismo bot
  if (!(isOwner || isROwner || m.fromMe)) {
    return conn.reply(m.chat, '✦ Solo el dueno/sub bot puede cambiar el nombre del bot.\n\nBy Navi', m)
  }

  if (!text || !String(text).trim()) {
    const current = getBotDisplayName(conn)
    return conn.reply(
      m.chat,
      '✦ Set Bot Name\n\n> Actual › *' +
        current +
        '*\n\n> Usa: *' +
        prefix +
        command +
        ' <nombre>*\n> Ejemplo: *' +
        prefix +
        command +
        ' shiina*\n\n> Solo cambia el nombre de *este* bot.\n\nBy Navi',
      m
    )
  }

  const newName = String(text).trim().slice(0, 25)
  if (newName.length < 1) {
    return conn.reply(m.chat, '✦ Nombre muy corto.\n\nBy Navi', m)
  }

  try {
    saveBotName(conn, newName)

    // Intentar cambiar nombre de perfil de WhatsApp (solo este conn)
    try {
      if (typeof conn.updateProfileName === 'function') {
        await conn.updateProfileName(newName)
      }
    } catch (e) {
      console.error('[setname-wa]', e && e.message ? e.message : e)
    }

    return conn.reply(
      m.chat,
      '✦ Nombre actualizado\n> Nuevo nombre › *' +
        newName +
        '*\n> Solo aplica a *este* bot.\n\nBy Navi',
      m
    )
  } catch (e) {
    console.error('[setname]', e)
    return conn.reply(
      m.chat,
      '✦ Error al guardar el nombre.\n> ' + (e && e.message ? e.message : e) + '\n\nBy Navi',
      m
    )
  }
}

handler.help = ['setname <nombre>', 'setbotname <nombre>']
handler.tags = ['owner']
handler.command = ['setname', 'setbotname', 'botname']
handler.owner = false

export default handler
