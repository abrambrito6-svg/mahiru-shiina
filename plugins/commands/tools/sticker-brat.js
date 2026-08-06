import { sticker } from '../../library/sticker.js'

const themes = {
  verde: 'green',
  green: 'green',
  blanco: 'white',
  white: 'white',
  negro: 'black',
  black: 'black',
  rosa: 'pink',
  pink: 'pink',
  azul: 'blue',
  blue: 'blue',
  rojo: 'red',
  red: 'red',
  amarillo: 'yellow',
  yellow: 'yellow',
  morado: 'purple',
  purple: 'purple'
}

const coloresLista = `✦ *Colores disponibles*

> verde (default)
> blanco
> negro
> rosa
> azul
> rojo
> amarillo
> morado

✦ *Uso*
> \( {' \){usedPrefix}brat'} rojo hola
> \( {' \){usedPrefix}brat'} hola`

let handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) {
    return m.reply(
`✦ *Comando Brat*

${coloresLista.replace(/\$\{usedPrefix\}/g, usedPrefix)}`
    )
  }

  let args = text.trim().split(/\s+/)
  let theme = 'green'
  let texto = text.trim()

  const posibleColor = args[0].toLowerCase()
  if (themes[posibleColor]) {
    theme = themes[posibleColor]
    texto = args.slice(1).join(' ').trim()
  }

  if (!texto) {
    return m.reply(
`✦ Falta el texto

${coloresLista.replace(/\$\{usedPrefix\}/g, usedPrefix)}`
    )
  }

  try {
    await m.reply('✦ Generando brat...')

    const apiUrl = `https://luxinfinity.vercel.app/api/tools/brat?text=\( {encodeURIComponent(texto)}&theme= \){theme}`

    const stiker = await sticker(false, apiUrl)
    if (!stiker) throw new Error('No se pudo crear el sticker')

    await conn.sendMessage(m.chat, {
      sticker: stiker
    }, { quoted: m })
  } catch (e) {
    console.error(e)
    await m.reply(`✦ Error generando el brat: ${e.message || e}`)
  }
}

handler.help = ['brat <color> <texto>']
handler.tags = ['sticker']
handler.command = ['brat']

export default handler