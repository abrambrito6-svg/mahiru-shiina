import fs from 'fs'
import path from 'path'

const SRC_DIR     = path.join(process.cwd(), 'src')
const BACKUP_FILE = path.join(process.cwd(), 'src', 'config', 'newsletter-backup.json')
const NAME_VARS   = ['newsletterName', 'canalNombreM', 'canalNombre']
const SKIP_FILES  = ['owner-inspectador.js', 'main-script.js']

function getAllJsFiles(dir, found = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory() && entry.name !== 'node_modules') getAllJsFiles(full, found)
    else if (entry.isFile() && entry.name.endsWith('.js') && !SKIP_FILES.includes(entry.name)) found.push(full)
  }
  return found
}

function applyReplacements(content, newJid, newName) {
  return content.split('\n').map(line => {
    let out = line
    out = out.replace(/\b(\d{15,})(@newsletter\b)/g, `${newJid}$2`)
    if (new RegExp(`\\b(${NAME_VARS.join('|')})\\s*(?::|=)\\s*['"]`).test(out)) {
      out = out.replace(
        /((?:newsletterName|canalNombreM|canalNombre)\s*(?::|=)\s*')((?:[^'\\]|\\.)*)(')/,
        (_, pre, _v, post) => `${pre}${newName.replace(/'/g, "\\'")}${post}`
      )
      out = out.replace(
        /((?:newsletterName|canalNombreM|canalNombre)\s*(?::|=)\s*")((?:[^"\\]|\\.)*)(")/,
        (_, pre, _v, post) => `${pre}${newName.replace(/"/g, '\\"')}${post}`
      )
    }
    return out
  }).join('\n')
}

const handler = async (m, { conn, text }) => {
  if (!text || !text.includes('/')) {
    return conn.reply(m.chat,
      '❌ *Formato:* #setnewsletter ID/Nombre\n*Ej:* #setnewsletter 120363427643259597/✿ Mahiru Updates ✿', m)
  }

  const slashIdx = text.indexOf('/')
  const newJid   = text.slice(0, slashIdx).trim()
  const newName  = text.slice(slashIdx + 1).trim()

  if (!/^\d{10,}$/.test(newJid)) return conn.reply(m.chat, '❌ El ID debe ser solo números.', m)
  if (!newName) return conn.reply(m.chat, '❌ Falta el nombre del canal después de la /.', m)

  await m.react('⏳')
  await conn.reply(m.chat, '🔍 Buscando y aplicando cambios...', m)

  const allFiles = getAllJsFiles(SRC_DIR)
  const targets  = allFiles.filter(f => {
    try {
      const c = fs.readFileSync(f, 'utf-8')
      return /\d{15,}@newsletter/.test(c) ||
             new RegExp(`\\b(${NAME_VARS.join('|')})\\s*(?::|=)\\s*['"]`).test(c)
    } catch { return false }
  })

  if (!targets.length) return conn.reply(m.chat, '⚠️ No encontré archivos con newsletter hardcodeado.', m)

  const backups = {}
  for (const f of targets) backups[f] = fs.readFileSync(f, 'utf-8')

  try {
    const configDir = path.join(process.cwd(), 'src', 'config')
    if (!fs.existsSync(configDir)) fs.mkdirSync(configDir, { recursive: true })
    fs.writeFileSync(BACKUP_FILE, JSON.stringify({ timestamp: new Date().toISOString(), files: backups }, null, 2), 'utf-8')
  } catch (e) { console.warn('Backup fallido:', e.message) }

  const changed = [], failed = [], noChange = []

  for (const filePath of targets) {
    const original = backups[filePath]
    try {
      const updated = applyReplacements(original, newJid, newName)
      if (updated.length < original.length * 0.98) {
        failed.push(path.relative(SRC_DIR, filePath) + ' (verificación tamaño)')
        continue
      }
      if (updated === original) { noChange.push(path.relative(SRC_DIR, filePath)); continue }
      fs.writeFileSync(filePath, updated, 'utf-8')
      changed.push(path.relative(SRC_DIR, filePath))
    } catch (e) {
      failed.push(path.relative(SRC_DIR, filePath) + ` (${e.message})`)
      try { fs.writeFileSync(filePath, original, 'utf-8') } catch {}
    }
  }

  global._newsletter = { jid: newJid + '@newsletter', name: newName }

  const lines = [
    '✅ *Newsletter actualizado*', '',
    `꒰  ꒱ *JID:* \`${newJid}@newsletter\``,
    `꒰  ꒱ *Nombre:* ${newName}`, '',
    `꒰  ꒱ *Archivos modificados:* ${changed.length}`,
    ...changed.map(f => `  › ${f}`),
  ]
  if (noChange.length) lines.push('', `꒰  ꒱ *Sin cambios:* ${noChange.length}`)
  if (failed.length)   lines.push('', `꒰  ꒱ *Errores (no tocados):* ${failed.length}`, ...failed.map(f => `  › ${f}`))
  lines.push('', '>  Backup en `src/config/newsletter-backup.json`')
  lines.push('> ♻️ Reinicia el bot para que los archivos carguen el nuevo valor.')

  await conn.reply(m.chat, lines.join('\n'), m)
  await m.react('✅')
}

handler.command = ['setnewsletter', 'setnew']
handler.help    = ['setnewsletter ID/Nombre']
handler.tags    = ['owner']
handler.owner   = true

export default handler