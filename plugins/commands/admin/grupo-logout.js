const handler = async (m, { conn }) => {
  await conn.sendMessage(m.chat, {
    text: `✧˚ ༘ ⋆｡˚ 𝑩𝒖𝒆𝒏𝒐… 𝒎𝒆 𝒗𝒐𝒚 𝒅𝒆 𝒆𝒔𝒕𝒆 𝒈𝒓𝒖𝒑𝒐, ¡𝒏𝒐𝒔 𝒗𝒆𝒎𝒐𝒔! (˶ᵔ ᵕ ᵔ˶) ✦`
  }, { quoted: m })

  try {
    await conn.groupLeave(m.chat)
  } catch (error) {
    console.error('[admin:logout] groupLeave failed', error)
  }
}

handler.help = ['logout']
handler.tags = ['grupo']
handler.command = ['logout']
handler.admin = true
handler.group = true

export default handler
