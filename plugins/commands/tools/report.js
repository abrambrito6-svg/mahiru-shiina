
const handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text) return conn.reply(m.chat, 
        `*Usage:*\n` +
        `${usedPrefix + command} 628xxxxxxxxxx|amount\n\n` +
        `*Example:*\n` +
        `${usedPrefix + command} 628123456789|5\n\n` +
        `Note: The "amount" is how many times the report will be sent.\n` +
        `If you put 0 or delete the number, it will do nothing.`, m);

    const [nomor, jumlah] = text.split('|').map(v => v?.trim());

    if (!nomor) return conn.reply(m.chat, '*Please enter a valid number.*', m);

    let amount = parseInt(jumlah) || 1;
    if (amount < 1) amount = 1;           // Minimum 1
    if (amount > 10) amount = 10;         // Maximum recommended (anti-ban)

    let number = nomor.replace(/[^0-9]/g, '');
    if (number.startsWith('0')) number = '62' + number.slice(1);
    if (!number.startsWith('62')) number = '62' + number;

    const target = number + '@s.whatsapp.net';

    await conn.reply(m.chat, 
        `✅ *Report sent successfully*\n\n` +
        `• Target: wa.me/${number}\n` +
        `• Reports: ${amount}\n` +
        `• Status: Sending...`, m);

    for (let i = 0; i < amount; i++) {
        await conn.report(target, 'spam', 'Spam / Inappropriate content');
        if (i < amount - 1) await new Promise(r => setTimeout(r, 800)); // Small delay
    }

    await conn.reply(m.chat, 
        `🚩 *All reports have been sent*\n\n` +
        `• Number: wa.me/${number}\n` +
        `• Total reports: ${amount}\n\n` +
        `*By Navi*`, m);
};

handler.help = ['report <number>|<amount>'];
handler.tags = ['tools'];
handler.command = ['report', 'reportar'];
handler.premium = true;

export default handler