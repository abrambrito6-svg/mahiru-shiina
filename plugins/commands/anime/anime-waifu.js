// ⚠️ Pon aquí tu API key y user_id de Gelbooru (Account > Options > API Access Credentials)
const GELBOORU_API_KEY = 'TU_API_KEY'
const GELBOORU_USER_ID = 'TU_USER_ID'

const RATING_LABELS = {
  s: '✅ Seguro', safe: '✅ Seguro', general: '✅ Seguro',
  q: '⚠️ Sugerente', questionable: '⚠️ Sugerente',
  e: '🔞 Explícito', explicit: '🔞 Explícito'
}

function pickRandom(list = []) {
  return list[Math.floor(Math.random() * list.length)]
}

function firstTag(tagString = '', fallback = 'Desconocido') {
  const tag = String(tagString || '').trim().split(/\s+/)[0]
  return tag ? tag.replace(/_/g, ' ') : fallback
}

async function fetchSafebooru() {
  const res = await fetch('https://safebooru.org/index.php?page=dapi&s=post&q=index&json=1&tags=1girl&limit=100')
  if (!res.ok) throw new Error('Safebooru no respondió')
  const posts = await res.json()
  if (!Array.isArray(posts) || !posts.length) throw new Error('Safebooru sin resultados')
  const post = pickRandom(posts)
  const tags = String(post.tags || '').trim().split(/\s+/)
  return {
    imageUrl: `https://safebooru.org/images/${post.directory}/${post.image}`,
    nombre: tags[0]?.replace(/_/g, ' ') || 'Desconocido',
    genero: tags[1]?.replace(/_/g, ' ') || 'Desconocido',
    valor: post.score ?? post.rating ?? 'N/A',
    estado: RATING_LABELS[post.rating] || '✅ Seguro',
    fuente: 'Safebooru'
  }
}

async function fetchDanbooru() {
  const res = await fetch('https://danbooru.donmai.us/posts.json?tags=1girl+rating:general+order:random&limit=1')
  if (!res.ok) throw new Error('Danbooru no respondió')
  const posts = await res.json()
  const post = Array.isArray(posts) ? posts[0] : null
  const imageUrl = post?.large_file_url || post?.file_url
  if (!post || !imageUrl) throw new Error('Danbooru sin resultados')
  return {
    imageUrl,
    nombre: firstTag(post.tag_string_character, firstTag(post.tag_string_general)),
    genero: firstTag(post.tag_string_general),
    valor: post.score ?? post.fav_count ?? 'N/A',
    estado: RATING_LABELS[post.rating] || '✅ Seguro',
    fuente: 'Danbooru'
  }
}

async function fetchGelbooru() {
  const url = `https://gelbooru.com/index.php?page=dapi&s=post&q=index&json=1&tags=1girl&limit=100&api_key=${GELBOORU_API_KEY}&user_id=${GELBOORU_USER_ID}`
  const res = await fetch(url)
  if (!res.ok) throw new Error('Gelbooru no respondió')
  const data = await res.json()
  const posts = data?.post
  if (!Array.isArray(posts) || !posts.length) throw new Error('Gelbooru sin resultados')
  const post = pickRandom(posts)
  const tags = String(post.tags || '').trim().split(/\s+/)
  return {
    imageUrl: post.file_url,
    nombre: tags[0]?.replace(/_/g, ' ') || 'Desconocido',
    genero: tags[1]?.replace(/_/g, ' ') || 'Desconocido',
    valor: post.score ?? 'N/A',
    estado: RATING_LABELS[post.rating] || '✅ Seguro',
    fuente: 'Gelbooru'
  }
}

const PROVIDERS = [fetchSafebooru, fetchDanbooru, fetchGelbooru]

async function getRandomWaifu() {
  const order = [...PROVIDERS].sort(() => Math.random() - 0.5)
  let lastError
  for (const provider of order) {
    try {
      return await provider()
    } catch (error) {
      lastError = error
    }
  }
  throw lastError || new Error('Ninguna fuente respondió.')
}

let handler = async (m, { conn, usedPrefix, command }) => {
  try {
    await m.react('🪵')
    await conn.reply(m.chat, ' *Buscando una waifu...*', m)

    const waifu = await getRandomWaifu()

    const caption = `❀ Nombre » ${waifu.nombre}
⚥ Genero » ${waifu.genero}
✰ Valor » ${waifu.valor}
♡ Estado » ${waifu.estado}
❖ Fuente » ${waifu.fuente}

By navi`

    const buttons = [
      { buttonId: usedPrefix + command, buttonText: { displayText: 'ver otro waifu' }, type: 1 }
    ]

    await conn.sendMessage(
      m.chat,
      {
        image: { url: waifu.imageUrl },
        caption,
        footer: 'mahiru Bot',
        buttons,
        headerType: 4
      },
      { quoted: m }
    )
  } catch (e) {
    console.error(e)
    await conn.reply(m.chat, '❌ Lo siento, ocurrió un error al buscar tu waifu.', m)
    return false
  }
}

handler.help = ['waifu']
handler.tags = ['anime']
handler.command = ['waifu']
handler.group = true
handler.register = true

export default handler
