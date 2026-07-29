let handler = async (m, { conn }) => {

const texto = `
𝗠𝗘𝗡𝗨 𝗘𝗖𝗢𝗡𝗢𝗠𝗜𝗔 𝗬 𝗥𝗣𝗚 (•ө•)♡

✦ #w • #work (˶ᵔ ᵕ ᵔ˶)♡
  ✧ trabaja para ganar ${m.moneda}
✦ #trabajo • #job (•ө•)♡
  ✧ elige tu empleo
✦ #slut • #prostituirse (> ਊ <)♡
  ✧ gana ${m.moneda} como prostituta
✦ #cf • #suerte (•ө•)♡
  ✧ apuesta a cara o cruz
✦ #crime • #crimen (●♡∀♡)
  ✧ roba como ladron
✦ #ruleta • #rt (˶ᵔ ᵕ ᵔ˶)♡
  ✧ apuesta al rojo o negro
✦ #casino • #apostar (●♡∀♡)
  ✧ apuesta en el casino
✦ #slot (•ө•)♡
  ✧ prueba tu suerte en slots
✦ #cartera • #wallet (˶ᵔ ᵕ ᵔ˶)♡
  ✧ ver tu dinero en cartera
✦ #bal • #bank (•ө•)♡
  ✧ ver tu dinero en el banco
✦ #deposit • #d (˶ᵔ ᵕ ᵔ˶)♡
  ✧ deposita al banco
✦ #with • #retirar (> ਊ <)♡
  ✧ retira del banco
✦ #transfer • #pay (•ө•)♡
  ✧ transfiere ${m.moneda} o xp
✦ #miming • #mine (˶ᵔ ᵕ ᵔ˶)♡
  ✧ mina y recolecta recursos
✦ #buyall • #buy (●♡∀♡)
  ✧ compra ${m.moneda} con xp
✦ #daily • #diario (˶ᵔ ᵕ ᵔ˶)♡
  ✧ recompensa diaria
✦ #cofre (•ө•)♡
  ✧ cofre diario con recursos
✦ #weekly • #semanal (˶ᵔ ᵕ ᵔ˶)♡
  ✧ regalo semanal
✦ #interes (•ө•)♡
  ✧ cobra intereses del banco
✦ #premiumbonus (●♡∀♡)
  ✧ bonus premium cada 8h
✦ #premiumpack (˶ᵔ ᵕ ᵔ˶)♡
  ✧ pack diario premium
✦ #monthly • #mensual (•ө•)♡
  ✧ recompensa mensual
✦ #steal • #robar (●♡∀♡)
  ✧ roba ${m.moneda} a alguien
✦ #robarxp (> ਊ <)♡
  ✧ roba xp a otro
✦ #eboard • #baltop (•ө•)♡
  ✧ ranking de mas ricos
✦ #aventura • #adventure (˶ᵔ ᵕ ᵔ˶)♡
  ✧ aventurate en un reino
✦ #curar • #heal (•ө•)♡
  ✧ cura tu salud
✦ #inv • #inventario (˶ᵔ ᵕ ᵔ˶)♡
  ✧ ver tu inventario
✦ #mazmorra • #explorar (●♡∀♡)
  ✧ explora mazmorras
✦ #halloween (•ө•)♡
  ✧ dulce o truco
✦ #christmas • #navidad (˶ᵔ ᵕ ᵔ˶)♡
  ✧ regalo navideño
`.trim();

await conn.sendMessage(
m.chat,
{
image: { url: 'https://files.catbox.moe/4pqyzv.jpg' },
caption: texto,
contextInfo: {
mentionedJid: [m.sender],
isForwarded: true,
forwardedNewsletterMessageInfo: {
newsletterJid: '120363427643259597@newsletter',
newsletterName: 'Kaneki Bot',
serverMessageId: -1,
},
},
},
{ quoted: m }
);
};

handler.command = ['menueconomia', 'rpgmenu', 'menurpg'];
export default handler;