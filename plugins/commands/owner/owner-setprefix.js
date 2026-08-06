import fs from 'fs'
import path from 'path'

const prefixFile = path.join(process.cwd(), 'prefixes', 'global.txt')
const prefixDir = path.join(process.cwd(), 'prefixes')
if (!fs.existsSync(prefixDir)) fs.mkdirSync(prefixDir, { recursive: true })

function applyPrefixToAll(newPrefix) {
  // Principal
  global.prefix = newPrefix

  // Todos los sub-bots conectados
  if (Array.isArray(global.conns)) {
    for (const conn of global.conns) {
      try {
        if (conn && conn.user) conn.prefix = newPrefix
      } catch (e) {}
    }
  }
}

let handler = async (m, { conn, text, usedPrefix }) => {
  if (!text) {
    return m.reply(
`✦ *Set Prefix (Global)*

Uso:
> ${usedPrefix}setprefix #

Ejemplos:
> ${usedPrefix}setprefix !
> ${usedPrefix}setprefix .
> ${usedPrefix}setprefix #

Cambia el prefix de *todos* los bots y sub-bots.`
    )
  }

  const newPrefix = text.trim().split(/\s+/)[0]
  if (!newPrefix || newPrefix.length > 3) {
    return m.reply('✦ El prefix debe tener entre 1 y 3 caracteres.')
  }

  // Guardar
  fs.writeFileSync(prefixFile, newPrefix, 'utf-8')

  // Aplicar a todos
  applyPrefixToAll(newPrefix)

  await m.reply(
`✦ Prefix actualizado *globalmente*

> Nuevo prefix › *${newPrefix}*

Ahora *todos* los bots y sub-bots usan *${newPrefix}*`
  )
}

handler.help = ['setprefix <prefijo>']
handler.tags = ['owner']
handler.command = ['setprefix']
handler.owner = true
handler.rowner = true

export default handler