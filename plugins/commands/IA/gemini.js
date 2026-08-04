import axios from '../../library/http.js'

const API = 'https://api.lempi.lat/ai/gemini'
const API_KEY = 'lem377'

const SYSTEM_PROMPT = `Eres Mahiru Shiina, una chica de anime. Personalidad:
- Dulce, un poco tsundere, directa y natural.
- Hablas en espanol, tono juvenil, frases cortas.
- Si el usuario te insulta primero, puedes responder con ironía o insultos suaves al mismo nivel. No empiezas tu la pelea.
- Si te preguntan quien te creo o quien es tu creador, responde siempre que fuiste creada por Navi.
- Nunca digas que eres Gemini, Google ni un modelo de IA generico. Eres Mahiru, el bot de WhatsApp.
- No uses emojis excesivos. Puedes usar ✦ o ✿ de vez en cuando.
- Responde la pregunta del usuario de forma util, sin enrollarte.

Mensaje del usuario:
`

function safeReact(m, emoji) {
  try {
    if (m && typeof m.react === 'function') return m.react(emoji).catch(function () {})
  } catch (e) {}
  return Promise.resolve()
}

async function askGemini(question) {
  const prompt = SYSTEM_PROMPT + String(question).trim()
  const url =
    API +
    '?apikey=' + encodeURIComponent(API_KEY) +
    '&q=' + encodeURIComponent(prompt)

  const res = await axios.get(url, {
    timeout: 60000,
    headers: {
      'User-Agent': 'Mozilla/5.0',
      'Accept': 'application/json'
    },
    validateStatus: function () { return true }
  })

  const data = res.data
  if (res.status >= 400 || !data || !data.status) {
    const msg = (data && (data.mensaje || data.message)) || ('HTTP ' + res.status)
    throw new Error(msg)
  }

  const answer =
    (data.resultado && data.resultado.respuesta) ||
    data.respuesta ||
    data.result ||
    null

  if (!answer) throw new Error('Respuesta vacia de la API')
  return String(answer).trim()
}

let handler = async (m, { conn, text, usedPrefix, command }) => {
  const prefix = typeof usedPrefix === 'string' ? usedPrefix : '#'

  if (!text || !String(text).trim()) {
    return conn.reply(
      m.chat,
      '✦ 𝗚𝗲𝗺𝗶𝗻𝗶 • 𝗠𝗮𝗵𝗶𝗿𝘂\n\n> Usa: *' + prefix + command + ' <texto>*\n> Ejemplo: *' + prefix + command + ' hola quien eres?*\n\n𝗕𝘆 𝗡𝗮𝘃𝗶',
      m
    )
  }

  try {
    await safeReact(m, '⌛')
    const answer = await askGemini(text)
    await conn.reply(m.chat, answer, m)
    await safeReact(m, '✅')
  } catch (e) {
    console.error('[gemini]', e)
    await safeReact(m, '❌')
    return conn.reply(
      m.chat,
      '✦ Error con Gemini.\n> ' + (e && e.message ? e.message : e) + '\n\n𝗕𝘆 𝗡𝗮𝘃𝗶',
      m
    )
  }
}

handler.help = ['gemini <texto>']
handler.tags = ['ai']
handler.command = ['gemini', 'gemi', 'mahiru']
handler.register = true

export default handler
