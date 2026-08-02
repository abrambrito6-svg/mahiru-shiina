import axios from '../../library/http.js'
const channelRD = '120363427643259597@newsletter'
const canalNombreM = '⋆ ᴹᵃʰⁱʳᵘ ˢʰⁱⁱⁿᵃ Channel • ᴗ •'

var handler = async (m, { conn, usedPrefix, command }) => {
try {
const img = await axios.get("https://files.catbox.moe/xh78sz.jpg", { responseType: "arraybuffer" })
let name = m.pushName || 'Aventurero'

const texto = `
𝗠𝗘𝗡𝗨 𝗠𝗔𝗡𝗨𝗔𝗟 (•ө•)♡

(˶ᵔ ᵕ ᵔ˶)♡ 𝗛𝗼𝗹𝗮 ${name}, 𝗲𝘀𝘁𝗮𝘀 𝘀𝗼𝗻 𝗹𝗮𝘀 𝗼𝗽𝗰𝗶𝗼𝗻𝗲𝘀 𝗱𝗲 𝗺𝗲𝗻𝘂

✿ ${usedPrefix}𝗺𝗲𝗻𝘂𝗮𝗹𝗹
  ─ 𝘮𝘶𝘦𝘴𝘵𝘳𝘢 𝘵𝘰𝘥𝘰𝘴 𝘭𝘰𝘴 𝘤𝘰𝘮𝘢𝘯𝘥𝘰𝘴

✿ ${usedPrefix}𝗺𝗲𝗻𝘂𝗱𝗲𝘀𝗰𝗮𝗿𝗴𝗮𝘀
  ─ 𝘥𝘦𝘴𝘤𝘢𝘳𝘨𝘢 𝘢𝘶𝘥𝘪𝘰𝘴, 𝘷𝘪𝘥𝘦𝘰𝘴, 𝘪𝘨, 𝘧𝘣, 𝘵𝘵

✿ ${usedPrefix}𝗺𝗲𝗻𝘂𝗲𝗰𝗼𝗻𝗼𝗺𝗶𝗮
  ─ 𝘤𝘳𝘦𝘢 𝘵𝘶 𝘢𝘷𝘦𝘯𝘵𝘶𝘳𝘢, 𝘮𝘪𝘯𝘢 𝘺 𝘨𝘢𝘯𝘢 𝘰𝘳𝘰

✿ ${usedPrefix}𝗺𝗲𝗻𝘂𝗴𝗮𝗰𝗵𝗮
  ─ 𝘨𝘪𝘳𝘢 𝘦𝘭 𝘥𝘦𝘴𝘵𝘪𝘯𝘰 𝘺 𝘤𝘰𝘭𝘦𝘤𝘤𝘪𝘰𝘯𝘢 𝘩𝘦𝘳𝘰𝘦𝘴

✿ ${usedPrefix}𝗺𝗲𝗻𝘂𝘀𝘁𝗶𝗰𝗸𝗲𝗿
  ─ 𝘤𝘳𝘦𝘢 𝘴𝘵𝘪𝘤𝘬𝘦𝘳𝘴 𝘶𝘯𝘪𝘤𝘰𝘴

✿ ${usedPrefix}𝗺𝗲𝗻𝘂𝗵𝗲𝗿𝗮𝗺𝗶𝗲𝗻𝘁𝗮𝘀
  ─ 𝘤𝘰𝘮𝘢𝘯𝘥𝘰𝘴 𝘶𝘵𝘪𝘭𝘦𝘴 𝘱𝘢𝘳𝘢 𝘵𝘰𝘥𝘰

✿ ${usedPrefix}𝗺𝗲𝗻𝘂𝗽𝗲𝗿𝗳𝗶𝗹
  ─ 𝘢𝘥𝘢𝘱𝘵𝘢 𝘵𝘶 𝘶𝘴𝘶𝘢𝘳𝘪𝘰 𝘺 𝘳𝘦𝘷𝘪𝘴𝘢 𝘵𝘶 𝘦𝘴𝘵𝘢𝘥𝘰

✿ ${usedPrefix}𝗺𝗲𝗻𝘂𝗴𝗿𝘂𝗽𝗼
  ─ 𝘩𝘦𝘳𝘳𝘢𝘮𝘪𝘦𝘯𝘵𝘢𝘴 𝘱𝘢𝘳𝘢 𝘢𝘥𝘮𝘪𝘯𝘴

✿ ${usedPrefix}𝗺𝗲𝗻𝘂𝗮𝗻𝗶𝗺𝗲
  ─ 𝘳𝘦𝘢𝘤𝘪𝘰𝘯𝘦𝘴 𝘥𝘦 𝘢𝘯𝘪𝘮𝘦 𝘪𝘤𝘰𝘯𝘪𝘤𝘢𝘴

✿ ${usedPrefix}𝗺𝗲𝗻𝘂𝗷𝘂𝗲𝗴𝗼𝘀
  ─ 𝘱𝘳𝘶𝘦𝘣𝘢 𝘵𝘶 𝘴𝘶𝘦𝘳𝘵𝘦 𝘺 𝘳𝘦𝘵𝘢 𝘢 𝘵𝘶𝘴 𝘢𝘮𝘪𝘨𝘰𝘴

✿ ${usedPrefix}𝗺𝗲𝗻𝘂𝗻𝘀𝗳𝘄
  ─ 𝘢𝘤𝘤𝘦𝘴𝘰 +18 𝘴𝘰𝘭𝘰 𝘢𝘥𝘶𝘭𝘵𝘰𝘴

✿ ${usedPrefix}𝗺𝗲𝗻𝘂𝗯𝘂𝘀𝗾𝘂𝗲𝗱𝗮𝘀
  ─ 𝘣𝘶𝘴𝘤𝘢 𝘪𝘯𝘧𝘰, 𝘭𝘦𝘵𝘳𝘢𝘴, 𝘷𝘪𝘥𝘦𝘰𝘴 𝘺 𝘮𝘢𝘴

𝗧𝗲 𝗲𝘀𝗽𝗲𝗿𝗮𝗺𝗼𝘀 (˶ᵔ ᵕ ᵔ˶)♡
`.trim();

await conn.sendMessage(
m.chat,
{
image: img.data,
caption: texto,
contextInfo: {
mentionedJid: [m.sender],
isForwarded: true,
forwardingScore: 999,
forwardedNewsletterMessageInfo: {
newsletterJid: channelRD,
newsletterName: canalNombreM,
serverMessageId: -1
}}
},
{ quoted: m }
)

} catch (e) {
await conn.reply(m.chat, "❌ Error:\n" + e.toString(), m)
return false;
}
}

handler.help = ["menumanual"]
handler.tags = ["main"]
handler.command = ["menumanual"]

export default handler