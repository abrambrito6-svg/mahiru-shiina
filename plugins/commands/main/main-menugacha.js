let handler = async (m, { conn }) => {
const texto = `
𝗠𝗘𝗡𝗨 𝗚𝗔𝗖𝗛𝗔 (•ө•)♡

* #rollwaifu • #rw • #roll *
\`waifu o husbando aleatorio\`

* #claim • #c • #reclamar *
\`reclamar un personaje\`

* #delclaimmsg *
\`restablecer mensaje al reclamar\`

* #setclaim • #setclaimmsg *
\`modificar mensaje al reclamar\`

* #buycharacter • #buychar *
\`comprar un personaje en venta\`

* #harem • #waifus • #claims *
\`ver tus personajes reclamados\`

* #removerwaifu • #removesale *
\`eliminar un personaje en venta\`

* #sell • #vender *
\`poner un personaje a la venta\`

* #charimage • #wimage *
\`ver imagen aleatoria de un personaje\`

* #serieinfo • #ainfo *
\`ver todos los personajes de una serie\`

* #charinfo • #winfo *
\`ver info de un personaje\`

* #favoritetop • #favtop *
\`top de personajes favoritos\`

* #giveallharem • #regalarharem *
\`regalar todos tus personajes\`

* #infogacha • #ginfo *
\`ver tu info personal del gacha\`

* #givechar • #givewaifu *
\`regalar un personaje a otro usuario\`

* #trade • #intercambiar *
\`intercambiar personajes de forma segura\`

* #robwaifu • #stealwaifu *
\`robar personaje del harem de otro\`

* #comprarproteccion • #proteger *
\`compra proteccion para tus personajes\`

* #renovarproteccion *
\`renueva la proteccion activa\`

* #setfav • #setfavorito *
\`poner de favorito a un personaje\`

* #vote • #votar *
\`votar por un personaje para subir valor\`

* #waifusboard • #topwaifus *
\`top de personajes con mayor valor\`

* #delwaifu • #delchar *
\`eliminar un personaje reclamado\`
`.trim();

await conn.sendMessage(
m.chat,
{
image: { url: 'https://i.ibb.co/qLJgs4hr/9a38c2e32e30bb213d6147dd9beeb654.jpg' },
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

handler.command = ['menugacha'];
export default handler;