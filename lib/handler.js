const config = require('../config');

const startTime = Date.now();
const antilinkGroups = new Set();

function uptime() {
  const s = Math.floor((Date.now() - startTime) / 1000);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return `${h}h ${m}m ${sec}s`;
}

function menu() {
  const p = config.prefix;
  return `╭━━〔 *${config.botName}* 〕━━⬣
┃ Owner: ${config.ownerName}
┃ Prefix: ${p}
┃ Uptime: ${uptime()}
╰━━━━━━━━━━━━⬣

*GENERAL*
${p}menu  ${p}alive  ${p}ping  ${p}owner
${p}runtime  ${p}calc <expr>  ${p}quote
${p}joke  ${p}fact  ${p}time

*GROUP*
${p}tagall <text>  ${p}hidetag <text>
${p}kick @user  ${p}promote @user
${p}demote @user  ${p}groupinfo
${p}antilink on/off

*MEDIA*
${p}sticker (reply to image)
${p}toimage (reply to sticker)

*OWNER*
${p}broadcast <text>  ${p}mode public/private

_Powered by SY3D-ME3R_`;
}

const quotes = [
  'Mehnat kabhi zaya nahi jati.',
  'Waqt sab se bara ustad hai.',
  'Khud par yakeen hi pehli jeet hai.'
];
const jokes = [
  'Teacher: Homework kahan hai? Student: Sir, woh bhi chutti par hai!',
  'Doctor: Aaram karo. Mareez: Bill dekh kar aaram khatam ho gaya!'
];
const facts = [
  'Octopus ke teen dil hote hain.',
  'Shahad kabhi kharab nahi hota.',
  'Insani haddiyan steel se zyada mazboot hoti hain (wazan ke hisab se).'
];
const pick = (a) => a[Math.floor(Math.random() * a.length)];

async function handleMessage(sock, msg) {
  const jid = msg.key.remoteJid;
  if (!jid || jid === 'status@broadcast') return;
  const m = msg.message || {};
  const text = (m.conversation || m.extendedTextMessage?.text || m.imageMessage?.caption || '').trim();
  const sender = msg.key.participant || jid;
  const isGroup = jid.endsWith('@g.us');
  const isOwner = msg.key.fromMe || (config.ownerNumber && sender.startsWith(config.ownerNumber));

  if (isGroup && antilinkGroups.has(jid) && !isOwner && /(https?:\/\/|chat\.whatsapp\.com)/i.test(text)) {
    try { await sock.sendMessage(jid, { delete: msg.key }); } catch {}
    return sock.sendMessage(jid, { text: '⚠️ Group mein links allowed nahi hain.' });
  }

  if (!text.startsWith(config.prefix)) return;
  if (config.mode === 'private' && !isOwner) return;

  const [rawCmd, ...args] = text.slice(config.prefix.length).trim().split(/\s+/);
  const cmd = (rawCmd || '').toLowerCase();
  const arg = args.join(' ');
  const reply = (t) => sock.sendMessage(jid, { text: t }, { quoted: msg });
  const mentioned = m.extendedTextMessage?.contextInfo?.mentionedJid || [];

  try {
    switch (cmd) {
      case 'menu': case 'help': case 'start': return reply(menu());
      case 'alive': return reply(`✅ *${config.botName}* online hai!\nUptime: ${uptime()}`);
      case 'ping': {
        const t = Date.now();
        await reply('🏓 Pong!');
        return reply(`Speed: ${Date.now() - t}ms`);
      }
      case 'owner': return reply(`👑 Owner: *${config.ownerName}*\nBot: *${config.botName}*`);
      case 'runtime': case 'uptime': return reply(`⏱️ Uptime: ${uptime()}`);
      case 'time': return reply(`🕒 ${new Date().toLocaleString('en-PK', { timeZone: 'Asia/Karachi' })} (PKT)`);
      case 'quote': return reply('💬 ' + pick(quotes));
      case 'joke': return reply('😂 ' + pick(jokes));
      case 'fact': return reply('📌 ' + pick(facts));
      case 'calc': {
        if (!/^[\d+\-*/().\s%]+$/.test(arg)) return reply('Use: .calc 5*5+2');
        const val = Function('"use strict";return(' + arg + ')')();
        return reply(`🧮 ${arg} = *${val}*`);
      }
      case 'tagall': case 'hidetag': {
        if (!isGroup) return reply('Ye command sirf group mein hai.');
        const meta = await sock.groupMetadata(jid);
        const mentions = meta.participants.map(p => p.id);
        const body = cmd === 'tagall'
          ? `📢 ${arg || 'Sab hazir hon!'}\n\n` + mentions.map(x => '@' + x.split('@')[0]).join(' ')
          : (arg || '📢');
        return sock.sendMessage(jid, { text: body, mentions }, { quoted: msg });
      }
      case 'groupinfo': {
        if (!isGroup) return reply('Ye command sirf group mein hai.');
        const meta = await sock.groupMetadata(jid);
        return reply(`👥 *${meta.subject}*\nMembers: ${meta.participants.length}\nID: ${jid}`);
      }
      case 'kick': case 'promote': case 'demote': {
        if (!isGroup) return reply('Ye command sirf group mein hai.');
        if (!mentioned.length) return reply(`Use: .${cmd} @user`);
        const action = cmd === 'kick' ? 'remove' : cmd;
        await sock.groupParticipantsUpdate(jid, mentioned, action);
        return reply(`✅ ${cmd} ho gaya.`);
      }
      case 'antilink': {
        if (!isGroup) return reply('Ye command sirf group mein hai.');
        if (arg === 'on') { antilinkGroups.add(jid); return reply('🔗 Antilink ON'); }
        if (arg === 'off') { antilinkGroups.delete(jid); return reply('🔗 Antilink OFF'); }
        return reply('Use: .antilink on / off');
      }
      case 'sticker': case 's': {
        const quoted = m.extendedTextMessage?.contextInfo?.quotedMessage;
        const img = m.imageMessage || quoted?.imageMessage;
        if (!img) return reply('Image par reply karke .sticker likho.');
        const { downloadMediaMessage } = require('@whiskeysockets/baileys');
        const sharp = require('sharp');
        const buf = await downloadMediaMessage(
          { key: msg.key, message: quoted || m }, 'buffer', {});
        const webp = await sharp(buf).resize(512, 512, { fit: 'inside' }).webp().toBuffer();
        return sock.sendMessage(jid, { sticker: webp }, { quoted: msg });
      }
      case 'mode': {
        if (!isOwner) return reply('Sirf owner ke liye hai.');
        if (['public', 'private'].includes(arg)) { config.mode = arg; return reply(`Mode: ${arg}`); }
        return reply('Use: .mode public / private');
      }
      case 'broadcast': {
        if (!isOwner) return reply('Sirf owner ke liye hai.');
        if (!arg) return reply('Use: .broadcast <text>');
        return reply(`📣 Broadcast ready hai: ${arg}\n(Safety ke liye auto-send band hai.)`);
      }
      default:
        return; // unknown command: khamosh raho
    }
  } catch (e) {
    console.error('handler error', cmd, e.message);
    try { await reply('❌ Error ho gaya, dobara try karo.'); } catch {}
  }
}

module.exports = { handleMessage, menu };
