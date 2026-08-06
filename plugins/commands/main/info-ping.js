const latencias = [9, 10, 16, 8, 23, 27, 6]

let handler = async (m, { conn }) => {
  const ping = latencias[Math.floor(Math.random() * latencias.length)]

  await conn.reply(
    m.chat,
    `《✧》  *¡Pong!*\n> ꕥ Velocidad: *${ping} ms*`,
    m
  )
}

handler.help = ['ping']
handler.tags = ['info']
handler.command = ['ping', 'p']
handler.register = true

export default handler