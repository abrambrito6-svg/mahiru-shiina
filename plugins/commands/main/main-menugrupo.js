let handler = async (m, { conn }) => {
const texto = `
𝗠𝗘𝗡𝗨 𝗚𝗥𝗨𝗣𝗢𝗦 (•ө•)♡

*#config • #on*
\`ver opciones de configuracion\`

*#hidetag*
\`envia un mensaje mencionando a todos\`

*#gp • #infogrupo*
\`ver info del grupo\`

*#linea • #listonline*
\`ver lista de usuarios en linea\`

*#setwelcome*
\`mensaje de bienvenida personalizado\`

*#setbye*
\`mensaje de despedida personalizado\`

*#link*
\`envia el link del grupo\`

*#admins • #admin*
\`mencionar a los admins\`

*#restablecer • #revoke*
\`restablecer enlace del grupo\`

*#grupo • #group [open]*
\`abrir grupo para todos\`

*#grupo • #group [close]*
\`cerrar grupo solo admins\`

*#kick [mencion]*
\`eliminar usuario del grupo\`

*#add • #añadir [numero]*
\`invitar usuario al grupo\`

*#promote [mencion]*
\`dar admin a un usuario\`

*#demote [mencion]*
\`quitar admin a un usuario\`

*#gpbanner • #groupimg*
\`cambiar imagen del grupo\`

*#gpname • #groupname*
\`cambiar nombre del grupo\`

*#gpdesc • #groupdesc*
\`cambiar descripcion del grupo\`

*#advertir • #warn*
\`dar advertencia a un usuario\`

*#unwarn • #delwarn*
\`quitar advertencias\`

*#advlist • #listadv*
\`ver lista de advertidos\`

*#banchat*
\`banear bot en el chat\`

*#unbanchat*
\`desbanear bot del chat\`

*#mute [mencion]*
\`el bot elimina mensajes del usuario\`

*#unmute [mencion]*
\`el bot deja de eliminar mensajes\`

*#encuesta • #poll*
\`crea una encuesta\`

*#delete • #del*
\`elimina mensajes de otros\`

*#fantasmas*
\`ver lista de inactivos\`

*#topmensajes • #topactividad*
\`ranking de mensajes de 30 dias\`

*#kickfantasmas*
\`elimina a los inactivos\`

*#invocar • #tagall • #todos*
\`invoca a todos los usuarios\`

*#setemoji • #setemo*
\`cambia emoji de invitacion\`

*#listnum • #kicknum*
\`elimina por prefijo de pais\`
`.trim();

await conn.sendMessage(
m.chat,
{
image: { url: 'https://files.catbox.moe/drg8ds.jpg' },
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
{ quoted: global.fkontak || m }
);
};

handler.command = ['menugrupo', 'gruposmenu'];
export default handler;