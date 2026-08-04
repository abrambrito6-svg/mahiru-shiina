import axios from '../../library/http.js'

const API = 'https://www.tikwm.com/api/user/info'

function safeReact(m, emoji) {
  try {
    if (m && typeof m.react === 'function') return m.react(emoji).catch(function () {})
  } catch (e) {}
  return Promise.resolve()
}

function cleanUser(input) {
  let u = String(input || '').trim()
  u = u.replace(/^@/, '')
  u = u.replace(/https?:\/\/(www\.)?tiktok\.com\/@/i, '')
  u = u.split(/[/?#\s]/)[0]
  return u.trim()
}

function formatNum(n) {
  const x = Number(n) || 0
  return x.toLocaleString('es-ES')
}

function formatDate(ts) {
  if (!ts) return 'N/A'
  const d = new Date(Number(ts) * (String(ts).length > 12 ? 1 : 1000))
  if (isNaN(d.getTime())) return 'N/A'
  return d.toISOString().replace('T', ' ').slice(0, 19)
}

function regionLabel(user) {
  const r =
    user.region ||
    user.country ||
    user.countryCode ||
    (user.commerceUserInfo && user.commerceUserInfo.region) ||
    null
  if (r) return String(r).toUpperCase()
  // a veces viene en language
  if (user.language) return String(user.language).toUpperCase()
  return 'N/A'
}

let handler = async (m, { conn, text, usedPrefix, command }) => {
  const prefix = typeof usedPrefix === 'string' ? usedPrefix : '#'

  if (!text || !String(text).trim()) {
    return conn.reply(
      m.chat,
      '✦ TikTok User\n\n> Usa: *' + prefix + command + ' <usuario>*\n> Ejemplo: *' + prefix + command + ' ntd1305120*\n\nBy Navi',
      m
    )
  }

  const username = cleanUser(text)
  if (!username) {
    return conn.reply(m.chat, '✦ Usuario invalido.\n\nBy Navi', m)
  }

  try {
    await safeReact(m, '⌛')

    const res = await axios.get(API, {
      params: { unique_id: username },
      timeout: 30000,
      headers: {
        'User-Agent': 'Mozilla/5.0',
        'Accept': 'application/json'
      },
      validateStatus: function () { return true }
    })

    const data = res.data
    if (res.status >= 400 || !data || data.code !== 0 || !data.data || !data.data.user) {
      await safeReact(m, '❌')
      return conn.reply(
        m.chat,
        '✦ No se encontro el usuario *@' + username + '*\n\nBy Navi',
        m
      )
    }

    const user = data.data.user
    const stats = data.data.stats || {}
    const nick = user.nickname || user.uniqueId || username
    const unique = user.uniqueId || username
    const bio = (user.signature || 'Sin bio').trim()
    const avatar = user.avatarLarger || user.avatarMedium || user.avatarThumb || ''
    const region = regionLabel(user)
    const privateAcc = user.privateAccount ? 'Si' : 'No'
    const verified = user.verified ? 'Si' : 'No'
    const created = formatDate(user.createTime)

    const caption =
      '✦ TikTok User\n\n' +
      '> @' + unique + '\n' +
      '> Nombre › *' + nick + '*\n' +
      '> Bio › ' + bio.slice(0, 120) + (bio.length > 120 ? '...' : '') + '\n\n' +
      '> Pais/Region › *' + region + '*\n' +
      '> Privada › ' + privateAcc + '\n' +
      '> Verificada › ' + verified + '\n' +
      '> User ID › ' + (user.id || 'N/A') + '\n' +
      '> Creada › ' + created + '\n\n' +
      '> Seguidores › *' + formatNum(stats.followerCount) + '*\n' +
      '> Siguiendo › *' + formatNum(stats.followingCount) + '*\n' +
      '> Likes › *' + formatNum(stats.heartCount || stats.heart) + '*\n' +
      '> Videos › *' + formatNum(stats.videoCount) + '*\n\n' +
      '> https://www.tiktok.com/@' + unique + '\n\n' +
      'By Navi'

    if (avatar) {
      await conn.sendMessage(
        m.chat,
        { image: { url: avatar }, caption: caption },
        { quoted: m }
      )
    } else {
      await conn.reply(m.chat, caption, m)
    }

    await safeReact(m, '✅')
  } catch (e) {
    console.error('[ttuser]', e)
    await safeReact(m, '❌')
    return conn.reply(
      m.chat,
      '✦ Error al buscar usuario.\n> ' + (e && e.message ? e.message : e) + '\n\nBy Navi',
      m
    )
  }
}

handler.help = ['ttuser <usuario>', 'tiktokuser <usuario>']
handler.tags = ['buscador', 'downloader']
handler.command = ['ttuser', 'tiktokuser', 'ttperfil', 'ttprofile']
handler.register = true

export default handler
