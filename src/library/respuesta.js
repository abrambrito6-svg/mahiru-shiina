const imagenes=[
"https://files.catbox.moe/xh78sz.jpg","https://files.catbox.moe/mhzny4.jpg","https://files.catbox.moe/lxcpnm.jpg","https://files.catbox.moe/494lft.jpg","https://files.catbox.moe/p5dm5a.jpg","https://files.catbox.moe/7xkjri.jpg"
]

const newsletterJid='120363335626706839@newsletter'
const newsletterName='𖥔⋆ ᴹᵃʰⁱʳᵘ ˢʰⁱⁱⁿᵃ꒱࣭'
const fallbackImage='https://files.catbox.moe/xh78sz.jpg'

const handler=async(type,conn,m,comando)=>{
const msg={
rowner: '「 🌸 」 𝑫𝒊𝒔𝒄𝒖𝒍𝒑𝒂... 𝒆𝒔𝒕𝒂 𝒇𝒖𝒏𝒄𝒊𝒐́𝒏 𝒆𝒔 𝒆𝒙𝒄𝒍𝒖𝒔𝒊𝒗𝒂 𝒑𝒂𝒓𝒂 𝒎𝒊 𝒄𝒓𝒆𝒂𝒅𝒐𝒓. 𝑵𝒐 𝒑𝒖𝒆𝒅𝒐 𝒑𝒆𝒓𝒎𝒊𝒕𝒊𝒓 𝒒𝒖𝒆 𝒂𝒍𝒈𝒖𝒊𝒆𝒏 𝒎𝒂́𝒔 𝒍𝒂 𝒖𝒔𝒆. (⁠◜⁠‿⁠◝⁠)⁠♡',

owner: '「 🌷 」 𝗟𝗼 𝘀𝗶𝗲𝗻𝘁𝗼... 𝗲𝘀𝘁𝗲 𝗰𝗼𝗺𝗮𝗻𝗱𝗼 𝗲𝘀𝘁𝗮́ 𝗿𝗲𝘀𝗲𝗿𝘃𝗮𝗱𝗼 𝘂́𝗻𝗶𝗰𝗮𝗺𝗲𝗻𝘁𝗲 𝗽𝗮𝗿𝗮 𝗺𝗶 𝗱𝘂𝗲𝗻̃𝗼 𝘆 𝗹𝗼𝘀 𝗱𝗲𝘀𝗮𝗿𝗿𝗼𝗹𝗹𝗮𝗱𝗼𝗿𝗲𝘀. (⁠๑⁠♡⁠⌓⁠♡⁠๑⁠)',

mods: '「 ☁️ 」 𝑷𝒆𝒓𝒅𝒐́𝒏... 𝒔𝒐𝒍𝒐 𝒍𝒐𝒔 𝒎𝒐𝒅𝒆𝒓𝒂𝒅𝒐𝒓𝒆𝒔 𝒂𝒖𝒕𝒐𝒓𝒊𝒛𝒂𝒅𝒐𝒔 𝒑𝒖𝒆𝒅𝒆𝒏 𝒖𝒕𝒊𝒍𝒊𝒛𝒂𝒓 𝒆𝒔𝒕𝒂 𝒇𝒖𝒏𝒄𝒊𝒐́𝒏. (⁠◜⁠‿⁠◝⁠)⁠♡',

premium: '「 💎 」 𝗣𝗮𝗿𝗲𝗰𝗲 𝗾𝘂𝗲 𝗲𝘀𝘁𝗮 𝗳𝘂𝗻𝗰𝗶𝗼́𝗻 𝗲𝘀 𝗲𝘅𝗰𝗹𝘂𝘀𝗶𝘃𝗮 𝗽𝗮𝗿𝗮 𝘂𝘀𝘂𝗮𝗿𝗶𝗼𝘀 𝗣𝗿𝗲𝗺𝗶𝘂𝗺. (⁠๑⁠♡⁠⌓⁠♡⁠๑⁠)',

group: '「 👥 」 𝑬𝒔𝒕𝒆 𝒄𝒐𝒎𝒂𝒏𝒅𝒐 𝒔𝒐𝒍𝒐 𝒇𝒖𝒏𝒄𝒊𝒐𝒏𝒂 𝒅𝒆𝒏𝒕𝒓𝒐 𝒅𝒆 𝒈𝒓𝒖𝒑𝒐𝒔. (⁠◜⁠‿⁠◝⁠)⁠♡',

private: '「 💌 」 𝑷𝒐𝒅𝒓𝒊́𝒂𝒔 𝒖𝒔𝒂𝒓 𝒆𝒔𝒕𝒆 𝒄𝒐𝒎𝒂𝒏𝒅𝒐 𝒆𝒏 𝒑𝒓𝒊𝒗𝒂𝒅𝒐... ♡ (⁠๑⁠♡⁠⌓⁠♡⁠๑⁠)',

admin: '「 🛡️ 」 𝗟𝗼 𝘀𝗶𝗲𝗻𝘁𝗼... 𝘂́𝗻𝗶𝗰𝗮𝗺𝗲𝗻𝘁𝗲 𝗹𝗼𝘀 𝗮𝗱𝗺𝗶𝗻𝗶𝘀𝘁𝗿𝗮𝗱𝗼𝗿𝗲𝘀 𝗽𝘂𝗲𝗱𝗲𝗻 𝘂𝘀𝗮𝗿 𝗲𝘀𝘁𝗼. (⁠@⁠_⁠@⁠)',

botAdmin: '「 ⚙️ 」 𝑵𝒆𝒄𝒆𝒔𝒊𝒕𝒐 𝒔𝒆𝒓 𝒂𝒅𝒎𝒊𝒏𝒊𝒔𝒕𝒓𝒂𝒅𝒐𝒓𝒂 𝒅𝒆𝒍 𝒈𝒓𝒖𝒑𝒐 𝒑𝒂𝒓𝒂 𝒉𝒂𝒄𝒆𝒓 𝒆𝒔𝒐. (⁠◜⁠‿⁠◝⁠)⁠♡',

unreg: '「 📖 」 𝗧𝘂 𝗽𝗲𝗿𝗳𝗶𝗹 𝘀𝗲 𝗰𝗿𝗲𝗮 𝗮𝘂𝘁𝗼𝗺𝗮́𝘁𝗶𝗰𝗮𝗺𝗲𝗻𝘁𝗲. 𝗦𝗶 𝗱𝗲𝘀𝗲𝗮𝘀 𝗿𝗲𝗶𝗻𝗶𝗰𝗶𝗮𝗿𝗹𝗼, 𝘂𝘀𝗮 */unreg si*. (⁠◜⁠‿⁠◝⁠)⁠♡',

nsfw: '「 🚫 」 𝑳𝒐 𝒔𝒊𝒆𝒏𝒕𝒐... 𝒆𝒍 𝒄𝒐𝒏𝒕𝒆𝒏𝒊𝒅𝒐 𝑵𝑺𝑭𝑾 𝒆𝒔𝒕𝒂́ 𝒅𝒆𝒔𝒂𝒄𝒕𝒊𝒗𝒂𝒅𝒐. (⁠•́⁠ ⁠ ⁠‿⁠ ⁠,⁠•̀⁠)',

restrict: '「 🔒 」 𝗘𝘀𝘁𝗮 𝗳𝘂𝗻𝗰𝗶𝗼́𝗻 𝗳𝘂𝗲 𝗿𝗲𝘀𝘁𝗿𝗶𝗻𝗴𝗶𝗱𝗮 𝗽𝗼𝗿 𝗺𝗶 𝗰𝗿𝗲𝗮𝗱𝗼𝗿. (⁠@⁠_⁠@⁠)`'
}[type]

if(msg){
const randomUrl=imagenes[Math.floor(Math.random()*imagenes.length)]
const matchedUrl='https://files.catbox.moe/xh78sz.jpg'

let rimg
try{
const response=await fetch(randomUrl)
if(response.ok){
const arrayBuffer=await response.arrayBuffer()
rimg=Buffer.from(arrayBuffer)
}else{
throw new Error()
}
}catch(error){
try{
const fallbackRes=await fetch(fallbackImage)
const fbBuffer=await fallbackRes.arrayBuffer()
rimg=Buffer.from(fbBuffer)
}catch{
rimg=null
}
}

try{
await conn.relayMessage(
m.chat,
{
extendedTextMessage:{
text:`${matchedUrl}\n\n${msg}`,
matchedText:matchedUrl,
canonicalUrl:matchedUrl,
title:'⏤͟͞ू⃪  ̸̷͢𝐑𝐮𝐛y͟ 𝐇𝐨𝐬𝐡in͟ᴏ 𝐁𝐨t͟˚₊·—̳͟͞͞♡̥',
description:'꒰ ᑲіᥱᥒ᥎ᥱᥒіძ᥆ ᥲ⋆ ᴹᵃʰⁱʳᵘ ˢʰⁱⁱⁿᵃ꒱',
previewType:'shadow',
jpegThumbnail:rimg,
contextInfo:{
quotedMessage:m.message,
participant:m.sender,
stanzaId:m.id,
remoteJid:m.chat,
isForwarded:true,
forwardingScore:999,
forwardedNewsletterMessageInfo:{
newsletterJid,
newsletterName,
serverMessageId:-1
}
}
}
},
{quoted:m}
)
await m.react('🎀')
}catch(e){
}
}

return true
}

export default handler