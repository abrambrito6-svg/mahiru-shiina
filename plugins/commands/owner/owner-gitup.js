import { execFile } from 'child_process'
import { promisify } from 'util'
import path from 'path'
import fs from 'fs'

const execFileAsync = promisify(execFile)
const ROOT = process.cwd()

// Carpetas/archivos que NUNCA se suben (sesiones, db, secretos, basura)
const IGNORE_EXTRA = [
  '.env',
  'node_modules',
  'MahiruSessions',
  'MahiruJadiBots',
  'RubyJadiBots',
  'sessions',
  'tmp',
  'src/banners',
  '*.db',
  '*.db-journal',
  '*.db-wal',
  '*.db-shm',
  'auth.db',
  'creds.json',
  'package-lock.json'
]

function cfg() {
  const g = global.github || {}
  return {
    user: String(g.user || process.env.GITHUB_USER || '').trim(),
    repo: String(g.repo || process.env.GITHUB_REPO || '').trim(),
    branch: String(g.branch || process.env.GITHUB_BRANCH || 'main').trim() || 'main',
    token: String(g.token || process.env.GITHUB_TOKEN || '').trim(),
    commitName: String(g.commitName || process.env.GITHUB_COMMIT_NAME || 'Mahiru Bot').trim(),
    commitEmail: String(g.commitEmail || process.env.GITHUB_COMMIT_EMAIL || 'bot@local').trim()
  }
}

function remoteUrl(c) {
  // HTTPS con token embebido (solo para push, no se loguea)
  return `https://${c.token}@github.com/${c.user}/${c.repo}.git`
}

async function run(cmd, args, opts = {}) {
  const { stdout, stderr } = await execFileAsync(cmd, args, {
    cwd: ROOT,
    maxBuffer: 8 * 1024 * 1024,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0', ...(opts.env || {}) },
    timeout: opts.timeout || 120000
  })
  return { stdout: (stdout || '').trim(), stderr: (stderr || '').trim() }
}

async function ensureGitignore() {
  const giPath = path.join(ROOT, '.gitignore')
  let content = ''
  try {
    content = fs.readFileSync(giPath, 'utf8')
  } catch {
    content = ''
  }
  const lines = new Set(content.split(/\r?\n/).map(l => l.trim()).filter(Boolean))
  let changed = false
  for (const rule of IGNORE_EXTRA) {
    if (!lines.has(rule)) {
      lines.add(rule)
      changed = true
    }
  }
  if (changed || !fs.existsSync(giPath)) {
    const body = [
      '# auto — owner-gitup',
      ...[...lines].sort(),
      ''
    ].join('\n')
    fs.writeFileSync(giPath, body)
  }
}

function maskSecret(text = '', token = '') {
  let out = String(text)
  if (token) out = out.split(token).join('***')
  return out.replace(/https:\/\/[^@\s]+@github\.com/gi, 'https://***@github.com')
}

let handler = async (m, { conn, args, usedPrefix, command }) => {
  const c = cfg()

  if (!c.user || c.user === 'TU_USUARIO' || !c.repo || c.repo === 'TU_REPO') {
    return m.reply(
      `🥀 Configura GitHub primero.\n\n` +
      `En *settings.js* → \`global.github\`\n` +
      `o en \`.env\`:\n` +
      `\`\`\`\nGITHUB_USER=tu_user\nGITHUB_REPO=tu_repo\nGITHUB_TOKEN=ghp_xxx\nGITHUB_BRANCH=main\n\`\`\`\n\n` +
      `Token: github.com/settings/tokens (permiso *repo*)`
    )
  }

  if (!c.token || c.token.length < 10) {
    return m.reply('🥀 Falta el *GITHUB_TOKEN*. Sin eso no puedo subir a un repo privado, pendejo.')
  }

  await m.reply('⏳ Revisando cambios locales… no me apures.')

  try {
    // 1) ¿Hay repo git?
    let isRepo = true
    try {
      await run('git', ['rev-parse', '--is-inside-work-tree'])
    } catch {
      isRepo = false
    }

    if (!isRepo) {
      await run('git', ['init'])
      await run('git', ['checkout', '-B', c.branch])
    }

    // 2) Identidad de commits
    await run('git', ['config', 'user.name', c.commitName])
    await run('git', ['config', 'user.email', c.commitEmail])

    // 3) Remote origin (actualiza URL con token)
    const url = remoteUrl(c)
    try {
      const { stdout: remotes } = await run('git', ['remote'])
      if (remotes.split(/\s+/).includes('origin')) {
        await run('git', ['remote', 'set-url', 'origin', url])
      } else {
        await run('git', ['remote', 'add', 'origin', url])
      }
    } catch {
      await run('git', ['remote', 'add', 'origin', url]).catch(() => {})
      await run('git', ['remote', 'set-url', 'origin', url]).catch(() => {})
    }

    // 4) .gitignore para no subir sesiones / .env / dbs
    await ensureGitignore()

    // 5) Estado
    const { stdout: status } = await run('git', ['status', '--porcelain'])
    if (!status) {
      return m.reply('✅ No hay cambios nuevos en el servidor.\nTodo igual que en GitHub (o sin diffs locales).')
    }

    const changed = status.split('\n').filter(Boolean)
    const preview = changed.slice(0, 15).map(l => `• ${l}`).join('\n')
    const more = changed.length > 15 ? `\n… y ${changed.length - 15} más` : ''

    // 6) Add solo lo trackeable (respeta .gitignore)
    await run('git', ['add', '-A'])

    // 7) Commit
    const msg =
      (args && args.length ? args.join(' ') : '') ||
      `backup servidor ${new Date().toISOString().replace('T', ' ').slice(0, 19)}`

    try {
      await run('git', ['commit', '-m', msg])
    } catch (e) {
      const err = maskSecret(e?.stderr || e?.message || e, c.token)
      if (/nothing to commit/i.test(err)) {
        return m.reply('✅ Nada que commitear (todo ignorado o sin cambios reales).')
      }
      throw e
    }

    // 8) Push
    await m.reply(
      `📦 Cambios detectados (*${changed.length}*):\n${preview}${more}\n\n🚀 Subiendo a *${c.user}/${c.repo}* (${c.branch})…`
    )

    try {
      await run('git', ['push', '-u', 'origin', c.branch], { timeout: 180000 })
    } catch (pushErr) {
      // Si el remoto tiene commits que no tenemos, intenta pull --rebase y re-push
      const pe = maskSecret(pushErr?.stderr || pushErr?.message || '', c.token)
      if (/non-fast-forward|fetch first|rejected/i.test(pe)) {
        await m.reply('⚠️ El repo remoto tiene cosas distintas. Intentando *pull --rebase* y de nuevo push…')
        await run('git', ['pull', '--rebase', 'origin', c.branch], { timeout: 180000 })
        await run('git', ['push', '-u', 'origin', c.branch], { timeout: 180000 })
      } else {
        throw pushErr
      }
    }

    await m.reply(
      `✅ Listo, subido a GitHub.\n` +
      `📂 \`${c.user}/${c.repo}\`\n` +
      `🌿 \`${c.branch}\`\n` +
      `💬 \`${msg}\`\n\n` +
      `Si el hosting se muere, tu código ya está en el repo `
    )
    m.react?.('✅')
  } catch (e) {
    const msg = maskSecret(e?.stderr || e?.stdout || e?.message || String(e), c.token)
    console.error('[gitup]', msg)
    await m.reply(
      `💔 Falló el upload a GitHub:\n\`\`\`\n${msg.slice(0, 900)}\n\`\`\`\n\n` +
      `Revisa: token, nombre del repo, que *git* esté instalado en el VPS, y permisos *repo*.`
    )
  }
}

handler.help = ['up', 'gitadd', 'gitup']
handler.tags = ['owner']
handler.command = ['up', 'gitadd', 'gitup', 'gitpush', 'backupgit']
handler.rowner = true

export default handler
