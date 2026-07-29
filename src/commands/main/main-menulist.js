import path from 'path'
import { prepareWAMessageMedia, generateWAMessageFromContent, proto } from '@whiskeysockets/baileys';
import moment from 'moment-timezone';

const menuMediaCache = new WeakMap();
let menuThumbPromise = null;

const defaultMenu = {
before: `⋆｡˚ ꒰ ¡𝗛𝗼𝗹𝗮 *%name*! ${ucapan()} ꒱ ˚｡⋆

𝘀𝗼𝘆 𝗠𝗮𝗵𝗶𝗿𝘂 ⋆ 𝗻𝗼 𝘀𝗼𝘆 𝘁𝘂 𝗲𝘀𝗽𝗼𝘀𝗮, 𝗽𝗲𝗿𝗼 𝘀𝗶́ 𝘁𝘂 𝗯𝗼𝘁 𝗳𝗮𝘃𝗼𝗿𝗶𝘁𝗼 (˶ᵔ ᵕ ᵔ˶) > 𝘅𝗱

┏━⊹ ﹅ 𝗗𝗔𝗧𝗢𝗦 𝗗𝗘𝗟 𝗕𝗢𝗧 ﹅ ⊹━┓
┃ ⋆ 👤 𝗗𝘂𝗲𝗻̃𝗼 › +502 5603 7776

┃ ⋆ 🌐 𝗠𝗼𝗱𝗼 › Público

┃ ⋆ 🧷 𝗠𝘂𝗹𝘁𝗶 𝗗𝗲𝘃𝗶𝗰𝗲 › Sí

┃ ⋆ ⏱️ 𝗔𝗰𝘁𝗶𝘃𝗼 𝗵𝗮𝗰𝗲 › %uptime

┃ ⋆ 👥 𝗨𝘀𝘂𝗮𝗿𝗶𝗼𝘀 › %totalreg
┗━━━━━━━━━━━━━━━━━┛`.trim(),
};

let handler = async (m, { conn, usedPrefix, __dirname }) => {
try {
const prefix = (typeof usedPrefix === 'string' ? usedPrefix : '.');

let { exp, level, role } = global.db.getUser(m.sender);
let name = await conn.getName(m.sender);

let _uptime = process.uptime() * 1000;
let _muptime;
if (process.send) {
process.send('uptime');
_muptime = await new Promise(resolve => {
process.once('message', resolve);
setTimeout(resolve, 1000);
}) * 1000;
}

let muptime = clockString(_muptime);
let uptime = clockString(_uptime);
let totalreg = await Promise.resolve(global.db.countUsers?.() ?? 0);

const fkontak = await getMenuQuoted(m);
const media = await getMenuMedia(conn);

let sections = [{
title: "ʚ 𝗠𝗘𝗡𝗨𝗦 𝗗𝗘 𝗞𝗔𝗡𝗘𝗞𝗜 ɞ",
rows: [
{ title: "᭝ 𝗠𝗘𝗡𝗨 𝗖𝗢𝗠𝗣𝗟𝗘𝗧𝗢", description: "lista completa de todos los comandos", id: `${prefix}menuall` },
{ title: "᭝ 𝗠𝗘𝗡𝗨 𝗗𝗘𝗦𝗖𝗔𝗥𝗚𝗔𝗦", description: "musica, video, tiktok, ig, fb y mas", id: `${prefix}menudescargas` },
{ title: "᭝ 𝗠𝗘𝗡𝗨 𝗘𝗖𝗢𝗡𝗢𝗠𝗜𝗔", description: "rpg, economia, mina, caza y aventura", id: `${prefix}menueconomia` },
{ title: "᭝ 𝗠𝗘𝗡𝗨 𝗚𝗔𝗖𝗛𝗔", description: "gacha, roll y coleccion de waifus", id: `${prefix}menugacha` },
{ title: "᭝ 𝗠𝗘𝗡𝗨 𝗦𝗧𝗜𝗖𝗞𝗘𝗥𝗦", description: "crea stickers y animados", id: `${prefix}menusticker` },
{ title: "᭝ 𝗠𝗘𝗡𝗨 𝗧𝗢𝗟𝗦", description: "herramientas y utilidades del bot", id: `${prefix}menuherramientas` },
{ title: "᭝ 𝗠𝗘𝗡𝗨 𝗣𝗘𝗥𝗙𝗜𝗟", description: "tu perfil, registro y nivel", id: `${prefix}menuperfil` },
{ title: "᭝ 𝗠𝗘𝗡𝗨 𝗚𝗥𝗨𝗣𝗢𝗦", description: "comandos para administrar grupos", id: `${prefix}menugrupo` },
{ title: "᭝ 𝗠𝗘𝗡𝗨 𝗔𝗡𝗜𝗠𝗘", description: "reacciones y busquedas de anime", id: `${prefix}menuanime` },
{ title: "᭝ 𝗠𝗘𝗡𝗨 𝗝𝗨𝗘𝗚𝗢𝗦", description: "minijuegos para jugar en el grupo", id: `${prefix}menujuegos` },
{ title: "᭝ 𝗠𝗘𝗡𝗨 𝗡𝗦𝗙𝗪", description: "comandos +18 solo para adultos", id: `${prefix}menunsfw` },
{ title: "᭝ 𝗠𝗘𝗡𝗨 𝗕𝗨𝗦𝗤𝗨𝗘𝗗𝗔𝗦", description: "busquedas de google, letras, info", id: `${prefix}menubusquedas` }
]
}];

let bodyText = `
 ࣪𝗜𝖭𝖥𝖮˚
─━━━━┉❈⏤͟͟͞͞★͟❈┉━━━━─
ი ̯ ✦̸̶ *𝖭𝖮𝖬𝖡𝖱𝖤*: %name
─━━━━┉❈⏤͟͟͞͞★͟❈┉━━━━─
ი ̯ ̸̶✦ *𝖤𝖷p:* %exp
─━━━━┉━━━─`;

bodyText = bodyText.replace(/%name/g, name)
.replace(/%exp/g, exp)
.replace(/%level/g, level)
.replace(/%role/g, role);

let beforeText = defaultMenu.before.replace(/%name/g, name)
.replace(/%muptime/g, muptime)
.replace(/%uptime/g, uptime)
.replace(/%totalreg/g, totalreg);

const nativeButtons = [
{
name: "quick_reply",
buttonParamsJson: JSON.stringify({
display_text: "",
id: `${prefix}essential`
})
},
{
name: "single_select",
buttonParamsJson: JSON.stringify({
title: "View the bot's menu ͜",
sections: sections
})
}
]

const interactiveMessage = proto.Message.InteractiveMessage.fromObject({
header: proto.Message.InteractiveMessage.Header.fromObject({
title: "",
hasMediaAttachment: true,
imageMessage: media.imageMessage
}),
body: proto.Message.InteractiveMessage.Body.fromObject({
text: `${beforeText}

${bodyText}`
}),
footer: proto.Message.InteractiveMessage.Footer.fromObject({ text: "usa #menumanual si no puedes usar los botones" }),
nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
buttons: nativeButtons,
messageParamsJson: JSON.stringify({ version: 1 })
})
})

let msgi = generateWAMessageFromContent(
m.chat,
{ viewOnceMessage: { message: { messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2 }, interactiveMessage } } },
{ userJid: conn.user.jid, quoted: fkontak || m }
)

await conn.relayMessage(m.chat, msgi.message, { messageId: msgi.key.id });
m.react('🙀');

} catch (e) {
conn.reply(m.chat, `꒰ 💔 Oops... ꒱ 𝗻𝗼 𝘀𝗲 𝗽𝘂𝗱𝗼 𝗰𝗮𝗿𝗴𝗮𝗿 𝗲𝗹 𝗺𝗲𝗻𝘂́.\n\n*Razón:* ${e}`, m);
throw e;
}
};

handler.help = ['menu'];
handler.tags = ['main'];
handler.register = true;
handler.command = ['menu', 'menú', 'help', 'listmenu'];

export default handler;

async function getMenuThumb() {
if (!menuThumbPromise) {
menuThumbPromise = fetch('https://files.catbox.moe/xh78sz.jpg')
.then(res => res.ok ? res.arrayBuffer() : null)
.then(buffer => buffer ? Buffer.from(buffer) : null)
.catch(() => null);
}
return menuThumbPromise;
}

async function getMenuQuoted(fallback) {
const thumb2 = await getMenuThumb();
if (!thumb2) return fallback;
return {
key: { participant: '0@s.whatsapp.net', remoteJid: 'status@broadcast', fromMe: false, id: 'Halo' },
message: {
productMessage: {
product: {
productImage: { jpegThumbnail: thumb2 },
title: '𝖬𝖤𝖭𝖴 𝖫𝖨𝖲𝖳 • ⋆ ᴹᵃʰⁱʳᵘ ˢʰⁱⁱⁿᵃ',
description: '╰┈➤ 𝖨𝖭𝖳𝖤𝖱𝖠𝖢𝖳𝖨𝖵𝖤 𝖬𝖤𝖭𝖴',
retailerId: 'INFO • ESTADO',
productImageCount: 1
},
businessOwnerJid: '0@s.whatsapp.net'
}
},
participant: '0@s.whatsapp.net'
};
}

async function getMenuMedia(conn) {
  const botJid = conn.user.jid

  // Revisar caché (ahora es un Map por JID, no WeakMap por objeto conn)
  const cached = global._menuMediaCache.get(botJid)
  if (cached) return cached

  // Si existe un banner personalizado guardado por #setbanner, usarlo
  const BANNERS_DIR = path.join(process.cwd(), 'src', 'banners')
  const safeJid = botJid.replace(/[^a-z0-9]/gi, '_')
  const bannerPath = path.join(BANNERS_DIR, `${safeJid}.jpg`)

  let imageSource
  try {
    const { existsSync } = await import('fs')
    if (existsSync(bannerPath)) {
      imageSource = { image: { url: bannerPath } }  // imagen local personalizada
    } else {
      imageSource = { image: { url: 'https://files.catbox.moe/drg8ds.jpg' } }  // default
    }
  } catch {
    imageSource = { image: { url: 'https://files.catbox.moe/xh78sz.jpg' } }
  }

  const media = await prepareWAMessageMedia(imageSource, { upload: conn.waUploadToServer })
  global._menuMediaCache.set(botJid, media)
  return media
}

function clockString(ms) {
let d = isNaN(ms) ? '--' : Math.floor(ms / 86400000);
let h = isNaN(ms) ? '--' : Math.floor(ms / 3600000) % 24;
let m = isNaN(ms) ? '--' : Math.floor(ms / 60000) % 60;
return [d, 'D', h, 'H', m, 'M'].map(v => v.toString().padStart(2, '0')).join(' ');
}

function ucapan() {
const time = moment.tz('America/Lima').format('HH');
let res = "Buenas Noches 🌙";
if (time >= 5 && time < 12) res = "𝘽𝙪𝙚𝙣𝙤𝙨 𝘿𝙞́𝙖𝙨 ☀️";
else if (time >= 12 && time < 18) res = "𝘽𝙪𝙚𝙣𝙖𝙨 𝙏𝙖𝙧𝙙𝙚𝙨 🌤️";
else if (time >= 18) res = "𝘽𝙪𝙚𝙣𝙖𝙨 𝙉𝙤𝙘𝙝𝙚𝙨 🌙";
return res;
}
