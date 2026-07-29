let handler = async (m, { conn }) => {
const texto = `
𝗠𝗘𝗡𝗨 𝗗𝗘 𝗕𝗨𝗦𝗤𝗨𝗘𝗗𝗔𝗦

✦ #tiktoksearch • #tiktoks
  ✧ buscador de videos de tiktok
✦ #ytsearch • #yts
  ✧ busquedas en youtube
✦ #githubsearch
  ✧ buscador de usuarios de github
✦ #pin • #pinterest
  ✧ buscador de imagenes de pinterest
✦ #imagen • #image
  ✧ buscador de imagenes de google
✦ #animesearch • #animess
  ✧ buscador de animes en tioanime
✦ #animei • #animeinfo
  ✧ buscador de capitulos
✦ #infoanime
  ✧ informacion de anime y manga
✦ #hentaimanga • #3hentai
  ✧ busca mangas hentai en pdf
✦ #xnxxsearch • #xnxxs
  ✧ buscador de videos xnxx
✦ #xvsearch • #xvideossearch
  ✧ buscador de videos xvideos
✦ #pornhubsearch • #phsearch
  ✧ buscador de videos pornhub
✦ #npmjs
  ✧ buscador de paquetes npm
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

handler.command = ['menubusquedas', 'busquedamenu'];
export default handler;