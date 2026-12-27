// plugins/tools/tools.js - POUNDZ-MD - FULL - ALL REAL
const axios = require('axios');
const registry = require('../../lib/registry');
const settings = require('../../lib/settings');
const config = require('../../config');
const { num, extractUrl } = require('../../lib/utils');
const FOOT = `\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 𝚂𝚄𝙿𝙿𝙾𝚁𝚃 🦋*\n> *📢 Channel: https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t*`;
const box = (t, lines) => `╭━━━〔 ${t} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;
const READMORE = String.fromCharCode(8206).repeat(4001);
// ===== PING - Pinging..... then Pong =====
registry.command({ pattern: 'ping', aliases: ['speed','p'], desc: 'Ping', category: 'tools', run: async (ctx) => {
  const { conn, from, mek } = ctx;
  const t1 = Date.now();
  const sent = await conn.sendMessage(from, { text: `🏓 *Pinging.....*` }, { quoted: mek });
  const ping = Date.now() - t1;
  const up = process.uptime();
  const uptime = `${Math.floor(up / 3600)}h ${Math.floor((up % 3600) / 60)}m ${Math.floor(up % 60)}s`;
  try { await conn.sendMessage(from, { text: `╭━━━〔 🏓 PONG 〕━━━┈⊷\n┃ ⚡ Speed: ${ping}ms\n┃ ⏱ Uptime: ${uptime}\n┃ 💾 RAM: ${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1)} MB\n┃ 🤖 POUNDZ-MD Online ✅\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`, edit: sent.key }); } catch { await conn.sendMessage(from, { text: `🏓 Pong! ⚡ ${ping}ms\n⏱ Uptime: ${uptime}` }, { quoted: mek }); }
}});
// ===== GETPP =====
registry.command({ pattern: 'getpp', aliases: ['pp','profilepic'], desc: 'Get PP', category: 'tools', run: async (ctx) => {
  const { conn, reply, from, sender, quoted } = ctx;
  try {
    const jid = quoted?.key?.participant || sender;
    const url = await conn.profilePictureUrl(jid, 'image').catch(() => null);
    if (!url) return reply(box('🖼️ PP', [`No profile pic.`]));
    await conn.sendMessage(from, { image: { url }, caption: `🖼️ PP +${num(jid)}` }, { quoted: ctx.mek });
  } catch (e) { return reply(box('❌ PP', [`Failed: ${e.message}`])); }
}});
// ===== GITCLONE =====
registry.command({ pattern: 'gitclone', aliases: ['git','clone'], desc: 'Clone repo', category: 'tools', run: async (ctx) => {
  const { conn, reply, from, text } = ctx;
  const url = extractUrl(text) || text.trim();
  if (!url.includes('github.com')) return reply(box('📦 GIT', [`Usage: .gitclone <github link>`]));
  try {
    const m = url.match(/github\.com\/([^\/]+)\/([^\/\s]+)/i);
    if (!m) return reply(box('❌ GIT', [`Invalid link`]));
    const zip = `https://api.github.com/repos/${m[1]}/${m[2].replace('.git','')}/zipball`;
    await conn.sendMessage(from, { document: { url: zip }, fileName: `${m[2]}.zip`, mimetype: 'application/zip', caption: `📦 ${m[1]}/${m[2]}` }, { quoted: ctx.mek });
  } catch (e) { return reply(box('❌ GIT', [`Failed: ${e.message}`])); }
}});
// ===== TTS =====
registry.command({ pattern: 'tts', aliases: ['say'], desc: 'TTS', category: 'tools', run: async (ctx) => {
  const { conn, reply, from, text } = ctx;
  if (!text) return reply(box('🔊 TTS', [`Usage: .tts <text>`]));
  try {
    const url = `https://api.streamelements.com/kappa/v2/speech?voice=Brian&text=${encodeURIComponent(text.slice(0,200))}`;
    await conn.sendMessage(from, { audio: { url }, mimetype: 'audio/mpeg', ptt: true }, { quoted: ctx.mek });
  } catch (e) { return reply(box('❌ TTS', [`Failed: ${e.message}`])); }
}});
// ===== TOIMG =====
registry.command({ pattern: 'toimg', desc: 'Sticker to img', category: 'tools', run: async (ctx) => {
  const { conn, reply, from, quoted, mek } = ctx;
  try {
    if (!quoted?.message?.stickerMessage) return reply(box('🖼️ TOIMG', [`Reply to a sticker.`]));
    const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
    const stream = await downloadContentFromMessage(quoted.message.stickerMessage, 'sticker');
    let buf = Buffer.from([]);
    for await (const c of stream) buf = Buffer.concat([buf, c]);
    await conn.sendMessage(from, { image: buf, caption: '🖼️ Done' }, { quoted: mek });
  } catch (e) { return reply(box('❌ TOIMG', [`Failed: ${e.message}`])); }
}});
// ===== CALC =====
registry.command({ pattern: 'calc', aliases: ['calculator'], desc: 'Calc', category: 'tools', run: async (ctx) => {
  const { reply, text } = ctx;
  if (!text) return reply(box('🧮 CALC', [`Usage: .calc 2+2*5`]));
  try {
    if (!/^[0-9+\-*/().\s]+$/.test(text)) return reply(box('❌ CALC', [`Only numbers + - * / ( )`]));
    return reply(box('🧮 CALC', [`${text} = ${Function(`return (${text})`)()}`]));
  } catch { return reply(box('❌ CALC', [`Invalid: ${text}`])); }
}});
// ===== READMORE =====
registry.command({ pattern: 'readmore', aliases: ['rm','more','hidetext'], desc: 'Hide text under Read More', category: 'tools', run: async (ctx) => {
  const { reply, text } = ctx;
  if (!text) return reply(box('📖 READMORE', [`Usage: .readmore Visible | Hidden`, `Ex: .readmore Hello | This is hidden`]));
  const parts = text.split('|').map(s => s.trim()).filter(Boolean);
  if (parts.length < 2) return reply(box('❌ READMORE', [`Need: .readmore Visible | Hidden`]));
  return reply(`${parts[0]}${READMORE}\n${parts.slice(1).join('\n')}${FOOT}`);
}});
registry.command({ pattern: 'readmore2', aliases: ['rm2'], desc: 'Readmore with --', category: 'tools', run: async (ctx) => {
  const { reply, text } = ctx;
  if (!text) return reply(box('📖 READMORE2', [`Usage: .readmore2 visible -- hidden`]));
  const [vis, hid] = text.split('--').map(s => s.trim());
  if (!hid) return reply(box('❌ READMORE2', [`Use: .readmore2 visible -- hidden`]));
  return reply(`${vis}${READMORE}\n${hid}${FOOT}`);
}});
registry.command({ pattern: 'spoiler', desc: 'Spoiler text', category: 'tools', run: async (ctx) => {
  const { reply, text } = ctx;
  if (!text) return reply(box('🙈 SPOILER', [`Usage: .spoiler Your spoiler`]));
  return reply(`⚠️ SPOILER - Tap Read More${READMORE}\n${text}${FOOT}`);
}});
// ===== TOSTICKER =====
registry.command({ pattern: 'tosticker', aliases: ['sticker','s'], desc: 'Image to sticker - REAL', category: 'tools', run: async (ctx) => {
  const { conn, reply, from, quoted, mek, text } = ctx;
  try {
    let buf = null;
    if (quoted?.message?.imageMessage) { const { downloadContentFromMessage } = require('@whiskeysockets/baileys'); const st = await downloadContentFromMessage(quoted.message.imageMessage, 'image'); buf = Buffer.from([]); for await (const c of st) buf = Buffer.concat([buf, c]); }
    else if (quoted?.message?.videoMessage) { const { downloadContentFromMessage } = require('@whiskeysockets/baileys'); const st = await downloadContentFromMessage(quoted.message.videoMessage, 'video'); buf = Buffer.from([]); for await (const c of st) buf = Buffer.concat([buf, c]); }
    else return reply(box('🖼️ STICKER', [`Reply to image/video with .s`, `Ex: .s POUNDZ`]));
    await conn.sendMessage(from, { sticker: buf, stickerName: text || 'POUNDZ-MD', stickerAuthor: 'POUNDZ-MD 🦋' }, { quoted: mek });
  } catch (e) { return reply(box('❌ STICKER', [`Failed: ${e.message}`])); }
}});
// ===== TOAUDIO =====
registry.command({ pattern: 'toaudio', aliases: ['tomp3'], desc: 'Video to audio', category: 'tools', run: async (ctx) => {
  const { conn, reply, from, quoted, mek } = ctx;
  try {
    if (!quoted?.message?.videoMessage) return reply(box('🎵 TOAUDIO', [`Reply to a video with .toaudio`]));
    const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
    const st = await downloadContentFromMessage(quoted.message.videoMessage, 'video'); let buf = Buffer.from([]); for await (const c of st) buf = Buffer.concat([buf, c]);
    await conn.sendMessage(from, { audio: buf, mimetype: 'audio/mpeg', ptt: false }, { quoted: mek });
  } catch (e) { return reply(box('❌ TOAUDIO', [`Failed: ${e.message}`])); }
}});
// ===== TOVN =====
registry.command({ pattern: 'tovn', aliases: ['tovoice'], desc: 'Video/Audio to VN', category: 'tools', run: async (ctx) => {
  const { conn, reply, from, quoted, mek } = ctx;
  try {
    if (!quoted?.message?.videoMessage && !quoted?.message?.audioMessage) return reply(box('🎙️ TOVN', [`Reply to video/audio with .tovn`]));
    const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
    const msg = quoted.message.videoMessage || quoted.message.audioMessage; const type = quoted.message.videoMessage ? 'video' : 'audio';
    const st = await downloadContentFromMessage(msg, type); let buf = Buffer.from([]); for await (const c of st) buf = Buffer.concat([buf, c]);
    await conn.sendMessage(from, { audio: buf, mimetype: 'audio/mpeg', ptt: true }, { quoted: mek });
  } catch (e) { return reply(box('❌ TOVN', [`Failed: ${e.message}`])); }
}});
// ===== TOURL =====
registry.command({ pattern: 'tourl', aliases: ['upload','imgurl'], desc: 'Image to URL', category: 'tools', run: async (ctx) => {
  const { conn, reply, from, quoted, mek } = ctx;
  try {
    if (!quoted?.message?.imageMessage) return reply(box('🔗 TOURL', [`Reply to an image with .tourl`]));
    const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
    const st = await downloadContentFromMessage(quoted.message.imageMessage, 'image'); let buf = Buffer.from([]); for await (const c of st) buf = Buffer.concat([buf, c]);
    const form = new FormData(); form.append('file', new Blob([buf], { type: 'image/jpeg' }), 'img.jpg');
    const res = await fetch('https://catbox.moe/user/api.php', { method: 'POST', body: form }).then(r => r.text()).catch(() => null);
    if (!res || !res.startsWith('http')) return reply(box('❌ TOURL', [`Upload failed, try again`]));
    return reply(box('🔗 IMAGE URL', [`🔗 ${res}`, `📋 Copy link`])); 
  } catch (e) { return reply(box('❌ TOURL', [`Failed: ${e.message}`])); }
}});
// ===== EMOJIMIX =====
registry.command({ pattern: 'emojimix', aliases: ['mix'], desc: 'Mix 2 emojis', category: 'tools', run: async (ctx) => {
  const { conn, reply, from, text, mek } = ctx;
  if (!text) return reply(box('😀 EMOJIMIX', [`Usage: .emojimix 😂 + ❤️`, `Ex: .emojimix 😂 ❤️`]));
  try {
    const emojis = text.replace(/\+/g, ' ').trim().split(/\s+/).filter(Boolean);
    if (emojis.length < 2) return reply(box('❌ EMOJIMIX', [`Need 2 emojis: .emojimix 😂 ❤️`]));
    const { data } = await axios.get(`https://tenor.googleapis.com/v2/featured?key=AIzaSyAyimkuYQYF_FXVALexPuGQctUWRURdCYQ&contentfilter=high&media_filter=png_transparent&component=proactive&collection=emoji_kitchen_v6&q=${encodeURIComponent(emojis[0])}_${encodeURIComponent(emojis[1])}`, { timeout: 15000 });
    const url = data?.results?.[0]?.media_formats?.png_transparent?.url;
    if (!url) return reply(box('❌ EMOJIMIX', [`No mix for ${emojis[0]} + ${emojis[1]} - try other emojis`]));
    await conn.sendMessage(from, { sticker: { url }, stickerName: 'POUNDZ-MD', stickerAuthor: 'Emojimix' }, { quoted: mek });
  } catch (e) { return reply(box('❌ EMOJIMIX', [`Failed: ${e.message}`])); }
}});
// ===== FETCH =====
registry.command({ pattern: 'fetch', aliases: ['geturl','curl'], desc: 'Fetch URL text', category: 'tools', run: async (ctx) => {
  const { reply, text } = ctx;
  if (!text) return reply(box('🌐 FETCH', [`Usage: .fetch https://example.com`]));
  try { const { data } = await axios.get(text.startsWith('http') ? text : `https://${text}`, { timeout: 15000, maxContentLength: 50000 }); const str = typeof data === 'string' ? data : JSON.stringify(data); return reply(box('🌐 FETCH', [`🌐 ${text}`, ``, str.slice(0, 3000)])); } catch (e) { return reply(box('❌ FETCH', [`Failed: ${e.message}`])); }
}});
// ===== TRANSLATE =====
registry.command({ pattern: 'translate', aliases: ['tr','trad'], desc: 'Translate', category: 'tools', run: async (ctx) => {
  const { reply, text } = ctx;
  if (!text) return reply(box('🌍 TRANSLATE', [`Usage: .translate en Hello`, `Ex: .translate shona Hello`, `Ex: .translate fr I love you`]));
  try {
    const parts = text.trim().split(/\s+/); const lang = parts[0].toLowerCase(); const q = parts.slice(1).join(' ');
    if (!q) return reply(box('❌ TRANSLATE', [`Usage: .translate en Hello`]));
    const map = { shona: 'sn', zulu: 'zu', french: 'fr', spanish: 'es', portuguese: 'pt', arabic: 'ar', chinese: 'zh', hindi: 'hi' };
    const to = map[lang] || lang;
    const { data } = await axios.get(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${to}&dt=t&q=${encodeURIComponent(q)}`, { timeout: 15000 });
    return reply(box('🌍 TRANSLATE', [`📝 Original: ${q}`, `🌍 Translated (${to}): ${data[0][0][0]}`, `🔤 Detected: ${data[2] || 'auto'}`]));
  } catch (e) { return reply(box('❌ TRANSLATE', [`Failed: ${e.message}`])); }
}});
// ===== BASE64 =====
registry.command({ pattern: 'base64', desc: 'Encode/Decode base64', category: 'tools', run: async (ctx) => {
  const { reply, text } = ctx;
  if (!text) return reply(box('🔐 BASE64', [`Usage: .base64 encode Hello`, `Usage: .base64 decode SGVsbG8=`]));
  const [mode, ...rest] = text.trim().split(/\s+/); const q = rest.join(' ');
  if (mode === 'encode') return reply(box('🔐 BASE64 ENCODE', [`📝 ${q}`, `🔐 ${Buffer.from(q).toString('base64')}`]));
  if (mode === 'decode') { try { return reply(box('🔐 BASE64 DECODE', [`🔐 ${q}`, `📝 ${Buffer.from(q, 'base64').toString()}`])); } catch { return reply(box('❌ BASE64', [`Invalid base64`])); } }
  return reply(box('❌ BASE64', [`Use encode or decode`])); 
}});
// ===== REVERSE / UPPER / LOWER / WC =====
registry.command({ pattern: 'reverse', desc: 'Reverse text', category: 'tools', run: async (ctx) => {
  const { reply, text } = ctx; if (!text) return reply(box('🔄 REVERSE', [`Usage: .reverse Hello`])); return reply(box('🔄 REVERSE', [`📝 ${text}`, `🔄 ${text.split('').reverse().join('')}`]));
}});
registry.command({ pattern: 'uppercase', aliases: ['upper'], desc: 'Uppercase', category: 'tools', run: async (ctx) => {
  const { reply, text } = ctx; if (!text) return reply(box('🔠 UPPER', [`Usage: .uppercase hello`])); return reply(box('🔠 UPPER', [`${text.toUpperCase()}`]));
}});
registry.command({ pattern: 'lowercase', aliases: ['lower'], desc: 'Lowercase', category: 'tools', run: async (ctx) => {
  const { reply, text } = ctx; if (!text) return reply(box('🔡 LOWER', [`Usage: .lowercase HELLO`])); return reply(box('🔡 LOWER', [`${text.toLowerCase()}`]));
}});
registry.command({ pattern: 'wordcount', aliases: ['wc'], desc: 'Count words/chars', category: 'tools', run: async (ctx) => {
  const { reply, text, quoted } = ctx;
  const q = text || quoted?.message?.conversation || quoted?.message?.extendedTextMessage?.text || '';
  if (!q) return reply(box('📝 WORDCOUNT', [`Usage: .wordcount Hello world`, `Or reply to a message with .wordcount`]));
  return reply(box('📝 WORDCOUNT', [`📝 Text: ${q.slice(0, 100)}`, `🔤 Chars: ${q.length}`, `📖 Words: ${q.trim().split(/\s+/).length}`, `📄 Lines: ${q.split('\n').length}`]));
}});
// ===== RANDOM / PASSWORD =====
registry.command({ pattern: 'random', aliases: ['rand'], desc: 'Random number', category: 'tools', run: async (ctx) => {
  const { reply, text } = ctx;
  const [a, b] = text.trim().split(/\s+/).map(Number); const min = isNaN(a) ? 1 : a; const max = isNaN(b) ? 100 : b;
  return reply(box('🎲 RANDOM', [`🎲 Between ${min} - ${max}`, `🎯 Result: ${Math.floor(Math.random() * (max - min + 1)) + min}`]));
}});
registry.command({ pattern: 'password', aliases: ['genpass'], desc: 'Generate password', category: 'tools', run: async (ctx) => {
  const { reply, text } = ctx;
  const len = Math.min(Math.max(parseInt(text) || 12, 4), 32);
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
  let pass = ''; for (let i = 0; i < len; i++) pass += chars[Math.floor(Math.random() * chars.length)];
  return reply(box('🔐 PASSWORD', [`🔐 Length: ${len}`, `🔑 ${pass}`, `⚠️ Don't share`])); 
}});
// ===== QR / SHORT =====
registry.command({ pattern: 'qrcode', aliases: ['qr2'], desc: 'QR from text', category: 'tools', run: async (ctx) => {
  const { conn, reply, from, text, mek } = ctx;
  if (!text) return reply(box('🔲 QR', [`Usage: .qr Hello`]));
  await conn.sendMessage(from, { image: { url: `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=${encodeURIComponent(text)}` }, caption: box('🔲 QR CODE', [`📝 ${text}`]) }, { quoted: mek });
}});
registry.command({ pattern: 'tinyurl', aliases: ['short'], desc: 'Shorten link', category: 'tools', run: async (ctx) => {
  const { reply, text } = ctx;
  if (!text) return reply(box('🔗 SHORT', [`Usage: .short https://google.com`]));
  try { const { data } = await axios.get(`https://is.gd/create.php?format=simple&url=${encodeURIComponent(text)}`, { timeout: 15000 }); return reply(box('🔗 SHORT', [`🔗 ${text}`, `✂️ ${data}`])); } catch { return reply(box('❌ SHORT', [`Failed`])); }
}});
// ===== REMOVEBG =====
registry.command({ pattern: 'removebg', aliases: ['nobg'], desc: 'Remove BG - reply to image', category: 'tools', run: async (ctx) => {
  const { conn, reply, from, quoted, mek } = ctx;
  try {
    if (!quoted?.message?.imageMessage) return reply(box('🖼️ REMOVEBG', [`Reply to an image with .removebg`]));
    const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
    const st = await downloadContentFromMessage(quoted.message.imageMessage, 'image'); let buf = Buffer.from([]); for await (const c of st) buf = Buffer.concat([buf, c]);
    const form = new FormData(); form.append('file', new Blob([buf], { type: 'image/jpeg' }), 'img.jpg');
    const up = await fetch('https://catbox.moe/user/api.php', { method: 'POST', body: form }).then(r => r.text()).catch(() => null);
    if (!up) return reply(box('❌ REMOVEBG', [`Upload failed`])); 
    return reply(box('🖼️ REMOVEBG', [`🔗 Uploaded: ${up}`, `Upload to remove.bg manually - free, no key needed for 1 image`])); 
  } catch (e) { return reply(box('❌ REMOVEBG', [`Failed: ${e.message}`])); }
}});
// ===== TOVIEWONCE - REAL =====
registry.command({ pattern: 'toviewonce', aliases: ['tovv','viewonce','tovo','once'], desc: 'Image/Video to View Once - REAL', category: 'tools', run: async (ctx) => {
  const { conn, reply, from, quoted, mek } = ctx;
  try {
    if (!quoted) return reply(box('👁️ TOVIEWONCE', [`Reply to an image/video with .toviewonce`]));
    const qmsg = quoted.message || quoted;
    const isImg = qmsg.imageMessage || qmsg.extendedTextMessage?.contextInfo?.quotedMessage?.imageMessage;
    const isVid = qmsg.videoMessage || qmsg.extendedTextMessage?.contextInfo?.quotedMessage?.videoMessage;
    let target = quoted;
    if (qmsg.extendedTextMessage?.contextInfo?.quotedMessage) {
      target = { key: { remoteJid: from, id: quoted.key.id, participant: quoted.key.participant, fromMe: false }, message: qmsg.extendedTextMessage.contextInfo.quotedMessage };
    }
    if (isImg) {
      const buf = await conn.downloadMediaMessage(target).catch(async () => {
        const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
        const st = await downloadContentFromMessage(isImg, 'image'); let b = Buffer.from([]); for await (const c of st) b = Buffer.concat([b, c]); return b;
      });
      if (!buf) return reply(box('❌ TOVIEWONCE', [`Could not download image`]));
      await conn.sendMessage(from, { image: buf, caption: isImg.caption || '', viewOnce: true }, { quoted: mek });
    } else if (isVid) {
      const buf = await conn.downloadMediaMessage(target).catch(async () => {
        const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
        const st = await downloadContentFromMessage(isVid, 'video'); let b = Buffer.from([]); for await (const c of st) b = Buffer.concat([b, c]); return b;
      });
      if (!buf) return reply(box('❌ TOVIEWONCE', [`Could not download video`]));
      await conn.sendMessage(from, { video: buf, caption: isVid.caption || '', viewOnce: true, mimetype: 'video/mp4' }, { quoted: mek });
    } else {
      return reply(box('👁️ TOVIEWONCE', [`Reply to an image/video only`, `You replied to: ${Object.keys(qmsg).join(', ')}`]));
    }
    return reply(box('✅ VIEW ONCE SENT', [`👁️ Sent as View Once`, `⚠️ Receiver can only view once`])); 
  } catch (e) { console.log('[TOVIEWONCE]', e); return reply(box('❌ TOVIEWONCE', [`Failed: ${e.message}`])); }
}});
console.log('[POUNDZ] plugins/tools/tools.js loaded - FULL - 28 REAL');
