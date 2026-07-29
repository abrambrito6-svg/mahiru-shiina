let handler = async (m, { conn }) => {
const texto = `
𝗠𝗘𝗡𝗨 𝗛𝗘𝗥𝗔𝗠𝗜𝗘𝗡𝗧𝗔𝗦 (•ө•)♡

*#calcular • #cal*
\`calcular todo tipo de ecuaciones\`

*#horario*
\`ver horario global de paises\`

*#fake • #fakereply*
\`crea un mensaje falso de un usuario\`

*#enhance • #remini • #hd*
\`mejora la calidad de una imagen\`

*#letra*
\`cambia la fuente de las letras\`

*#read • #readviewonce • #ver*
\`ver imagenes de una sola vista\`

*#whatmusic • #shazam*
\`descubre el nombre de canciones\`

*#ss • #ssweb*
\`ver el estado de una pagina web\`

*#length • #tamaño*
\`cambia tamaño de imagenes y videos\`

*#say • #decir*
\`repetir un mensaje\`

*#todoc • #todocument*
\`crea documentos de audio, imagen y video\`

*#wiki • #wikipedia*
\`consulta info en wikipedia\`

*#logocorazon • #logopareja • #logogaming*
\`crea logos con texto\`
`.trim();

await conn.sendMessage(
m.chat,
{
image: { url: 'https://files.catbox.moe/xh78sz.jpg' },
caption: texto,
contextInfo: {
mentionedJid: [m.sender],
isForwarded: true,
forwardedNewsletterMessageInfo: {
newsletterJid: '120363427643259597@newsletter',
newsletterName: '⋆ ᴹᵃʰⁱʳᵘ ˢʰⁱⁱⁿᵃ Channel • ᴗ •',
serverMessageId: -1,
},
},
},
{ quoted: m }
);
};

handler.command = ['menuherramientas', 'herramientasmenu'];
export default handler;