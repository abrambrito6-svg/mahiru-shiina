import { prepareWAMessageMedia } from '@whiskeysockets/baileys'
let handler = async (m, { conn }) => {
const texto = `
╭━━〔 🌸 𝗣𝗘𝗥𝗙𝗜𝗟 • 𝗠𝗘𝗡𝗨 🌸 〕━━⬣

❖ 👤 #setname
> Cambia el nombre que aparecerá en tu perfil.

❖ 🎂 #setage | #edad
> Actualiza tu edad dentro del sistema.

❖ 🗑️ #unreg | #quitaregistro
> Elimina por completo tu registro.

❖ 📖 #profile | #perfil
> Consulta toda tu información.

❖ 💍 #marry @usuario
> Envía una propuesta de matrimonio.

❖ 💔 #divorce
> Finaliza tu matrimonio actual.

❖ ⚧️ #setgenre
> Configura tu género.

❖ 🚮 #delgenre
> Elimina el género registrado.

❖ 🎉 #setbirth
> Guarda tu fecha de cumpleaños.

❖ ❌ #delbirth
> Borra tu fecha de nacimiento.

❖ 📝 #setdescription
> Añade una biografía personalizada.

❖ 🧹 #deldescription
> Elimina tu biografía.

❖ 🏆 #lb | #lboard
> Ranking global de usuarios.

❖ 📈 #level | #lvl
> Consulta tu nivel y experiencia.

❖ 💎 #premium
> Obtén beneficios exclusivos.

❖ 💌 #confesar
> Envía una confesión anónima.

╰━━━━━━━━━━━━━━━━━━⬣
`.trim()

const banner = 'https://files.catbox.moe/4pqyzv.jpg'
const link = 'https://whatsapp.com/channel/0029Vb6XXXXXXXX'

await conn.sendMessage(
m.chat,
{
image: { url: banner },
caption: texto,

linkPreview: await prepareWAMessageMedia(
{
image: { url: banner }
},
{
upload: conn.waUploadToServer,
mediaTypeOverride: 'thumbnail-link'
}
).then(({ imageMessage }) => ({
'canonical-url': link,
'matched-text': link,
title: '🌸 Mahiru Shiina',
description: 'Menú de Perfil',
jpegThumbnail: imageMessage?.jpegThumbnail
? Buffer.from(imageMessage.jpegThumbnail)
: undefined,
highQualityThumbnail: imageMessage
})),

contextInfo: {
mentionedJid: [m.sender],
isForwarded: true,
forwardedNewsletterMessageInfo: {
newsletterJid: '120363427643259597@newsletter',
newsletterName: '..⃗. ☠︎『 𝑻𝒐𝒌𝒚𝒐 • 𝑮𝒉𝒐𝒖𝒍 』☾ִ ּ',
serverMessageId: -1
}
}
},
{ quoted: fkontak }
)
};

handler.command = ['menuperfil', 'perfilmenu'];
export default handler;
