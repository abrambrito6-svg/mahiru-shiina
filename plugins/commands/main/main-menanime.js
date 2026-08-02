let handler = async (m, { conn }) => {
const texto = `
 ⊹ 𝗠𝗘𝗡𝗨 𝗔𝗡𝗜𝗠𝗘 / 𝗥𝗘𝗔𝗖𝗜𝗢𝗡𝗘𝗦 ⊹ 💢

✦ *#angry • #enojado* + <mencion>
  ✧ 🙀 estar enojado
✦ *#bite* + <mencion>
  ✧ 😼 muerde a alguien
✦ *#bleh* + <mencion>
  ✧ 😛 sacar la lengua
✦ *#blush* + <mencion>
  ✧ 🫣 sonrojarte
✦ *#bored • #aburrido* + <mencion>
  ✧ 😴 estar aburrido
✦ *#cry* + <mencion>
  ✧ 😿 llorar por algo
✦ *#cuddle* + <mencion>
  ✧ 🥺 acurrucarse
✦ *#dance* + <mencion>
  ✧ 💃 pasitos prohibidos
✦ *#drunk* + <mencion>
  ✧ 🥴 estar borracho
✦ *#eat • #comer* + <mencion>
  ✧ 😋 comer algo rico
✦ *#facepalm* + <mencion>
  ✧ 🤦 palmada en la cara
✦ *#happy • #feliz* + <mencion>
  ✧ 🤩 saltar de felicidad
✦ *#hug* + <mencion>
  ✧ 🫂 dar un abrazo
✦ *#preg • #embarazar* + <mencion>
  ✧ 🫃 embarazar a alguien
✦ *#kill* + <mencion>
  ✧ 💥 matar a alguien
✦ *#kiss • #besar* + <mencion>
  ✧ 🫦 dar un beso
✦ *#laugh* + <mencion>
  ✧ 😹 reirte de alguien
✦ *#lick* + <mencion>
  ✧ 👅 lamer a alguien
✦ *#love • #amor* + <mencion>
  ✧ 🥰 estar enamorado
✦ *#pat* + <mencion>
  ✧ 🐾 acariciar a alguien
✦ *#poke* + <mencion>
  ✧ 👉 picar a alguien
✦ *#pout* + <mencion>
  ✧ 😾 hacer pucheros
✦ *#punch* + <mencion>
  ✧ 👊 dar un puñetazo
✦ *#run* + <mencion>
  ✧ 🏃 correr
✦ *#sad • #triste* + <mencion>
  ✧ 😔 expresar tristeza
✦ *#scared* + <mencion>
  ✧ 🙀 estar asustado
✦ *#seduce* + <mencion>
  ✧ 😏 seducir a alguien
✦ *#shy • #timido* + <mencion>
  ✧ 🙈 sentir timidez
✦ *#slap* + <mencion>
  ✧ 🖐️ dar una bofetada
✦ *#dias • #days*
  ✧ ☀️ buenos dias
✦ *#noches • #nights*
  ✧ 🌙 buenas noches
✦ *#sleep* + <mencion>
  ✧ 😴 ir a dormir
✦ *#smoke* + <mencion>
  ✧ 🚬 fumar
✦ *#think* + <mencion>
  ✧ 🤔 pensar en algo
`.trim();

await conn.sendMessage(
m.chat,
{
image: { url: 'https://i.postimg.cc/T2Wmfmtq/mahiru-shiina-Navi-1.jpg' },
caption: texto,
contextInfo: {
mentionedJid: [m.sender],
isForwarded: true,
forwardedNewsletterMessageInfo: {
newsletterJid: '120363427643259597@newsletter',
newsletterName: '☠︎ 𖤐『 𝐊𝐚𝐧𝐞𝐤𝐢 • 𝐁𝐥𝐚𝐜𝐤 』𖤐',
serverMessageId: -1,
},
},
},
{ quoted: m }
);
};

handler.command = ['menuanime', 'reaccionesmenu'];
export default handler;