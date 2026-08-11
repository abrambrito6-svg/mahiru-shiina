import { prepareWAMessageMedia } from '@whiskeysockets/baileys'

const banner = 'https://files.catbox.moe/xh78sz.jpg'
const link = 'https://files.catbox.moe/drg8ds.jpg'

const menu = `
╭〔 ✦ 𝗠𝗘𝗡𝗨 〕
│
│ ✧ .ping
│ ✧ .menu
│ ✧ .help
│ ✧ .info
│ ✧ .owne
│
╰────────────
`.trim()

try {
  const { imageMessage } = await prepareWAMessageMedia(
    {
      image: { url: banner }
    },
    {
      upload: sock.waUploadToServer,
      mediaTypeOverride: 'thumbnail-link'
    }
  )

  imageMessage.height = 720
  imageMessage.width = 480

  await sock.sendMessage(
    msg.chat,
    {
      text: `${menu}\n\n${link}`,
      linkPreview: {
        'canonical-url': link,
        'matched-text': link,
        title: 'Navi-API',
        description: 'Navi-API • Menú principal',
        jpegThumbnail: imageMessage?.jpegThumbnail
          ? Buffer.from(imageMessage.jpegThumbnail)
          : undefined,
        highQualityThumbnail: imageMessage || undefined
      },
      contextInfo: {
        mentionedJid: [owner, msg.sender],
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
          newsletterJid: canalId,
          serverMessageId: '0',
          newsletterName: canalName
        }
      }
    },
    {
      quoted: msg
    }
  )

} catch (e) {
  console.error('Error creando preview:', e)

  await sock.sendMessage(
    msg.chat,
    {
      text: menu,
      contextInfo: {
        mentionedJid: [owner, msg.sender],
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
          newsletterJid: canalId,
          serverMessageId: '0',
          newsletterName: canalName
        }
      }
    },
    {
      quoted: msg
    }
  )
}