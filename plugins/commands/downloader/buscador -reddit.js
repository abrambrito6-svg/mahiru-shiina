import axios from '../../library/http.js'
import { assertRemoteFileSize, replyIfMediaTooLarge } from '../../library/media-size.js'

const imageExtRegex = /\.(jpg|jpeg|png|gif|webp)(\?.*)?$/i

function extractImageUrl(post) {
  if (post.post_hint === 'image' && post.url && imageExtRegex.test(post.url)) return post.url
  if (imageExtRegex.test(post.url || '')) return post.url

  const preview = post.preview?.images?.[0]?.source?.url
  if (preview) return preview.replace(/&amp;/g, '&')

  const galleryImg = post.media_metadata && Object.values(post.media_metadata)[0]
  if (galleryImg?.s?.u) return galleryImg.s.u.replace(/&amp;/g, '&')

  return null
}

async function searchReddit(query) {
  const { data } = await axios.get('https://www.reddit.com/search.json', {
    params: { q: query, sort: 'relevance', limit: 40, restrict_sr: 0 },
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36' },
    timeout: 15000
  })

  const posts = data?.data?.children?.map(c => c.data) || []

  return posts
    .filter(post => !post.over_18)
    .map(post => ({ ...post, imageUrl: extractImageUrl(post) }))
    .filter(post => post.imageUrl)
}

let handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) return m.reply(`✳️ Ingresa qué quieres buscar.\nEjemplo: *${usedPrefix + command} gatitos bebé*`)

  await m.react('🕒')

  try {
    const results = await searchReddit(text)

    if (!results.length) {
      await m.react('❌')
      return m.reply(`❌ No se encontraron imágenes para *${text}* (o solo había contenido +18, que se filtra por defecto).`)
    }

    const selected = results.slice(0, 10)

    for (const post of selected) {
      try {
        await assertRemoteFileSize(post.imageUrl, { label: 'imagen de Reddit' })
        await conn.sendMessage(m.chat, {
          image: { url: post.imageUrl },
          caption: `🅁 *${post.title}*\n\n📍 r/${post.subreddit}  ·  👍 ${post.ups}\n🔗 https://reddit.com${post.permalink}`
        }, { quoted: m })
      } catch (err) {
        if (await replyIfMediaTooLarge(conn, m.chat, err, m, { label: 'imagen de Reddit' })) continue
        console.error('Reddit item error:', err.message)
      }
    }

    await m.react('✅')
  } catch (error) {
    console.error(error)
    await m.react('❌')
    return m.reply(`❌ Error al buscar en Reddit:\n${error.message}`)
  }
}

handler.help = ['reddit <búsqueda>']
handler.tags = ['buscador']
handler.command = ['reddit', 'redditimg', 'rdt','34rule','34r']
handler.group = true

export default handler
