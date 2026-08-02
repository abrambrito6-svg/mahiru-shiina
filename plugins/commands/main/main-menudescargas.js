let handler = async (m, { conn }) => {
const texto = `
𝗠𝗘𝗡𝗨 𝗗𝗘 𝗗𝗘𝗦𝗖𝗔𝗥𝗚𝗔𝗦 (◍•ᴗ•◍)❤

✦ #play • #play2 • #playdoc (๑♡⌓♡๑)
  ✧ descarga musica/video de youtube por busqueda
✦ #ytmp3 • #ytmp4 (◍•ᴗ•◍)❤
  ✧ descarga directa de youtube por link
✦ #tiktok • #tt (๑♡⌓♡๑)
  ✧ descarga videos de tiktok
✦ #mediafire • #mf (；∀；)
  ✧ descargar archivos de mediafire
✦ #mega • #mg (；∀；)
  ✧ descargar archivos de mega
✦ #fb • #facebook (◍•ᴗ•◍)❤
  ✧ descargar videos de facebook
✦ #twitter • #x (๑♡⌓♡๑)
  ✧ descargar videos de twitter/x
✦ #ig • #instagram (◍•ᴗ•◍)❤
  ✧ descargar contenido de instagram
✦ #tts • #tiktoks (；∀；)
  ✧ buscar videos de tiktok
✦ #terabox • #tb (；∀；)
  ✧ descargar archivos de terabox
✦ #ttimg • #ttmp3 (๑♡⌓♡๑)
  ✧ fotos y audios de tiktok
✦ #gitclone (；∀；)
  ✧ descargar repos de github
✦ #xvideosdl • #xnxxdl (；∀；)
  ✧ descargar videos +18
✦ #apk • #modapk (◍•ᴗ•◍)❤
  ✧ descargar apks de aptoide
✦ #tiktokrandom (๑♡⌓♡๑)
  ✧ video aleatorio de tiktok
✦ #npmdl (；∀；)
  ✧ descargar paquetes de npm
✦ #anime • #animedl (◍•ᴗ•◍)❤
  ✧ descargar enlaces de anime
`.trim();

await conn.sendMessage(
m.chat,
{
image: { url: 'https://i.postimg.cc/T2Wmfmtq/https_//i.postimg.cc/XXXXXXXX/mahiru-shiina-Navi-1.jpg' },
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

handler.command = ['menudescargas', 'dlmenu', 'descargas'];
export default handler;