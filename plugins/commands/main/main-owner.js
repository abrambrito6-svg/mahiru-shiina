let handler = async (m, { conn }) => {
  await conn.sendContact(
    m.chat,
    [
      ['50249372443', '👑 Navi | Mahiru • Shiina']
    ],
    m
  )
}

handler.help = ['owner', 'creador']
handler.tags = ['info']
handler.command = ['owner', 'creador']

export default handler