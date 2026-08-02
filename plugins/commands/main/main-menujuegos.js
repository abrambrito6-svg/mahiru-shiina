let handler = async (m, { conn }) => {
const texto = `
𝗠𝗘𝗡𝗨 𝗝𝗨𝗘𝗚𝗢𝗦 (•ө•)♡

✿ *#amistad • #amigorandom*
\`hacer amigos con un juego\`

✿ *#chiste*
\`la bot te cuenta un chiste\`

✿ *#consejo*
\`la bot te da un consejo\`

✿ *#doxeo • #doxear*
\`simular un doxeo falso\`

✿ *#facto*
\`la bot te lanza un facto\`

✿ *#formarpareja*
\`forma una pareja\`

✿ *#formarpareja5*
\`forma 5 parejas diferentes\`

✿ *#frase*
\`la bot te da una frase\`

✿ *#chupalo*
\`hacer que un usuario te la chupe\`

✿ *#aplauso*
\`aplaudirle a alguien\`

✿ *#marron*
\`burlarte del color de piel\`

✿ *#suicidar*
\`suicidate (broma)\`

✿ *#iq • #iqtest*
\`calcular el iq de alguien\`

✿ *#meme*
\`meme aleatorio\`

✿ *#morse*
\`convierte texto a morse\`

✿ *#nombreninja*
\`nombre ninja aleatorio\`

✿ *#paja • #pajeame*
\`la bot te hace una paja\`

✿ *#personalidad*
\`busca tu personalidad\`

✿ *#piropo*
\`lanza un piropo\`

✿ *#pregunta*
\`hazle una pregunta a la bot\`

✿ *#ship • #pareja*
\`probabilidad de enamorarte\`

✿ *#sorteo*
\`empieza un sorteo\`

✿ *#top*
\`top de personas\`

✿ *#ahorcado*
\`juega al ahorcado\`

✿ *#genio*
\`ronda de preguntas con el genio\`

✿ *#mates • #matematicas*
\`matematicas para ganar recompensas\`

✿ *#ppt*
\`piedra papel o tijeras\`

✿ *#sopa • #buscarpalabra*
\`sopa de letras\`

✿ *#pvp • #suit*
\`pvp contra otro usuario\`

✿ *#ttt*
\`crea sala de juego\`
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

handler.command = ['menujuegos', 'juegosmenu'];
export default handler;