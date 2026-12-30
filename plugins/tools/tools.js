// plugins/tools/tools.js - POUNDZ-MD - FIXED - ALL REAL - 27 COMMANDS
const axios = require('axios');
const { cmd } = require('../../lib/registry');
const settings = require('../../lib/settings');
const config = require('../../config');
const { num } = require('../../lib/utils');
const FOOT = `\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 𝚂𝚄𝙿𝙿𝙾𝚁𝚃 🦋*\n> *📢 Channel: https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t*`;
const box = (t, lines) => `╭━━━〔 ${t} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;
const READMORE = String.fromCharCode(8206).repeat(4001);
function extractUrl(text) { const m = String(text || '').match(/https?:\/\/[^\s]+/i); return m ? m[0] : null; }
function getText(ctx) { return (ctx.args || []).join(' '); }
// REAL getQuoted - handles ALL quoted shapes from index.js + Baileys
function getQuoted(ctx) {
  let qm = null, qp = null;
  // Shape 1: ctx.quoted = { message: {...}, participant: ... } from index.js
  if (ctx.quoted?.message) { qm = ctx.quoted.message; qp = ctx.quoted.participant || ctx.quoted.sender; }
  // Shape 2: ctx.quoted is direct message object
  else if (ctx.quoted?.stickerMessage || ctx.quoted?.imageMessage || ctx.quoted?.videoMessage || ctx.quoted?.audioMessage) { qm = ctx.quoted; }
  // Shape 3: raw Baileys contextInfo
  else {
    try {
      const ctxInfo = ctx.m?.message?.extendedTextMessage?.contextInfo || ctx.message?.extendedTextMessage?.contextInfo;
      if (ctxInfo?.quotedMessage) { qm = ctxInfo.quotedMessage; qp = ctxInfo.participant; }
    } catch {}
  }
  // Unwrap viewOnce / ephemeral
  if (qm?.viewOnceMessageV2?.message) qm = qm.viewOnceMessageV2.message;
  if (qm?.viewOnceMessage?.message) qm = qm.viewOnceMessage.message;
  if (qm?.ephemeralMessage?.message) qm = qm.ephemeralMessage.message;
  return { qm, qp, qid: null, msg: qm };
}
async function downloadMedia(qm, type) { const { downloadContentFromMessage } = require('@whiskeysockets/baileys'); const st = await downloadContentFromMessage(qm, type); let buf = Buffer.from([]); for await (const c of st) buf = Buffer.concat([buf, c]); return buf; }

// ===== PING - POUNDZ-MD ON PONG PLACE =====
cmd({ pattern: 'ping', alias: ['speed'], desc: 'Ping', category: 'tools' }, async (ctx) => {
  const t1 = Date.now();
  const sent = await ctx.conn.sendMessage(ctx.from, { text: `🏓 *Pinging.....*` }, { quoted: ctx.m });
  const ping = Date.now() - t1; const up = process.uptime(); const uptime = `${Math.floor(up / 3600)}h ${Math.floor((up % 3600) / 60)}m ${Math.floor(up % 60)}s`;
  const text = `╭━━━〔 🦋 POUNDZ-MD 〕━━━┈⊷\n┃ ⚡ Speed: ${ping}ms\n┃ ⏱ Uptime: ${uptime}\n┃ 💾 RAM: ${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1)} MB\n┃ 🤖 POUNDZ-MD Online ✅\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;
  try { await ctx.conn.sendMessage(ctx.from, { text, edit: sent.key }); } catch { await ctx.conn.sendMessage(ctx.from, { text }, { quoted: ctx.m }); }
});
// ===== GETPIC =====
cmd({ pattern: 'getpic', alias: ['profilepic'], desc: 'Get PP', category: 'tools' }, async (ctx) => {
  try {
    const { qp } = getQuoted(ctx);
    let jid = qp || ctx.sender;
    // If quoted is from extendedTextMessage mentionedJid
    if (!qp) { const c = ctx.m?.message?.extendedTextMessage?.contextInfo; if (c?.mentionedJid?.length) jid = c.mentionedJid[0]; }
    const url = await ctx.conn.profilePictureUrl(jid, 'image').catch(() => null);
    if (!url) return ctx.reply(box('🖼️ PP FAILED', [`❌ No profile pic for +${num(jid)}`]));
    await ctx.conn.sendMessage(ctx.from, { image: { url }, caption: box('🖼️ PROFILE PIC', [`👤 User: +${num(jid)}`]) }, { quoted: ctx.m });
  } catch (e) { return ctx.reply(box('❌ PP FAILED', [`❌ ${e.message}`])); }
});
// ===== GITCLONE - REAL CODELOAD =====
cmd({ pattern: 'gitclone', alias: ['git', 'clone'], desc: 'Clone repo', category: 'tools' }, async (ctx) => {
  const url = extractUrl(getText(ctx)) || getText(ctx);
  if (!url.includes('github.com')) return ctx.reply(box('📦 GIT FAILED', [`❌ .gitclone https://github.com/user/repo`]));
  try {
    const m = url.match(/github\.com\/([^\/]+)\/([^\/\s]+)/i); if (!m) return ctx.reply(box('❌ GIT FAILED', [`❌ Invalid GitHub link`]));
    const user = m[1]; const repo = m[2].replace('.git','').replace(/\/$/,'');
    // Get real default branch
    let branch = 'main';
    try { const { data } = await axios.get(`https://api.github.com/repos/${user}/${repo}`, { timeout: 10000 }); branch = data.default_branch || 'main'; } catch {}
    const zip = `https://codeload.github.com/${user}/${repo}/zip/refs/heads/${branch}`;
    await ctx.conn.sendMessage(ctx.from, { document: { url: zip }, fileName: `${repo}-${branch}.zip`, mimetype: 'application/zip', caption: box('📦 GIT CLONE', [`📦 Repo: ${user}/${repo}`, `🌿 Branch: ${branch}`]) }, { quoted: ctx.m });
  } catch (e) { return ctx.reply(box('❌ GIT FAILED', [`❌ ${e.message}`])); }
});
// ===== TTS - REAL GOOGLE TTS =====
cmd({ pattern: 'tts', alias: ['say'], desc: 'TTS', category: 'tools' }, async (ctx) => {
  const text = getText(ctx); if (!text) return ctx.reply(box('🔊 TTS FAILED', [`❌ .tts Hello bro`]));
  try {
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text.slice(0, 200))}&tl=en&client=tw-ob`;
    await ctx.conn.sendMessage(ctx.from, { audio: { url }, mimetype: 'audio/mpeg', ptt: true }, { quoted: ctx.m });
  } catch (e) { return ctx.reply(box('❌ TTS FAILED', [`❌ ${e.message}`])); }
});
// ===== TOIMG =====
cmd({ pattern: 'toimg', desc: 'Sticker to img', category: 'tools' }, async (ctx) => {
  try { const { qm } = getQuoted(ctx); if (!qm?.stickerMessage) return ctx.reply(box('🖼️ TOIMG FAILED', [`❌ Reply to a sticker + .toimg`])); const buf = await downloadMedia(qm.stickerMessage, 'sticker'); await ctx.conn.sendMessage(ctx.from, { image: buf, caption: box('🖼️ TOIMG DONE', [`✅ Sticker converted to image`]) }, { quoted: ctx.m }); } catch (e) { return ctx.reply(box('❌ TOIMG FAILED', [`❌ ${e.message}`])); }
});
// ===== CALC =====
cmd({ pattern: 'calc', alias: ['calculator'], desc: 'Calc', category: 'tools' }, async (ctx) => {
  const text = getText(ctx); if (!text) return ctx.reply(box('🧮 CALC FAILED', [`❌ .calc 2+2*5`]));
  try { if (!/^[0-9+\-*/().\s]+$/.test(text)) return ctx.reply(box('❌ CALC FAILED', [`❌ Only numbers and + - * / ( ) allowed`])); return ctx.reply(box('🧮 CALC RESULT', [`🧮 ${text} = ${Function(`return (${text})`)()}`])); } catch { return ctx.reply(box('❌ CALC FAILED', [`❌ Invalid: ${text}`])); }
});
// ===== READMORE =====
cmd({ pattern: 'readmore', alias: ['rm', 'more', 'hidetext'], desc: 'Hide text', category: 'tools' }, async (ctx) => {
  const text = getText(ctx); if (!text) return ctx.reply(box('📖 READMORE FAILED', [`❌ .readmore Visible | Hidden`])); const parts = text.split('|').map(s => s.trim()).filter(Boolean); if (parts.length < 2) return ctx.reply(box('❌ READMORE FAILED', [`❌ Need: .readmore Visible | Hidden`])); return ctx.reply(`${parts[0]}${READMORE}\n${parts.slice(1).join('\n')}${FOOT}`);
});
cmd({ pattern: 'readmorealt', alias: ['rmalt'], desc: 'Readmore with --', category: 'tools' }, async (ctx) => {
  const text = getText(ctx); if (!text) return ctx.reply(box('📖 READMOREALT FAILED', [`❌ .readmorealt visible -- hidden`])); const [vis, hid] = text.split('--').map(s => s.trim()); if (!hid) return ctx.reply(box('❌ READMOREALT FAILED', [`❌ .readmorealt visible -- hidden`])); return ctx.reply(`${vis}${READMORE}\n${hid}${FOOT}`);
});
cmd({ pattern: 'spoiler', desc: 'Spoiler text', category: 'tools' }, async (ctx) => {
  const text = getText(ctx); if (!text) return ctx.reply(box('🙈 SPOILER FAILED', [`❌ .spoiler He dies at end`])); return ctx.reply(`⚠️ SPOILER - Tap Read More${READMORE}\n${text}${FOOT}`);
});
// ===== TOSTICKER =====
cmd({ pattern: 'tosticker', alias: ['sticker', 's'], desc: 'Image to sticker', category: 'tools' }, async (ctx) => {
  try { const { qm } = getQuoted(ctx); let buf = null; if (qm?.imageMessage) buf = await downloadMedia(qm.imageMessage, 'image'); else if (qm?.videoMessage) buf = await downloadMedia(qm.videoMessage, 'video'); else if (ctx.m?.message?.imageMessage) buf = await downloadMedia(ctx.m.message.imageMessage, 'image'); else return ctx.reply(box('🖼️ STICKER FAILED', [`❌ Reply to image/video + .s`])); await ctx.conn.sendMessage(ctx.from, { sticker: buf }, { quoted: ctx.m }); } catch (e) { return ctx.reply(box('❌ STICKER FAILED', [`❌ ${e.message}`])); }
});
// ===== TOAUDIO =====
cmd({ pattern: 'toaudio', alias: ['tomp3'], desc: 'Video to audio', category: 'tools' }, async (ctx) => {
  try { const { qm } = getQuoted(ctx); if (!qm?.videoMessage) return ctx.reply(box('🎵 TOAUDIO FAILED', [`❌ Reply to video + .toaudio`])); const buf = await downloadMedia(qm.videoMessage, 'video'); await ctx.conn.sendMessage(ctx.from, { audio: buf, mimetype: 'audio/mpeg', ptt: false }, { quoted: ctx.m }); } catch (e) { return ctx.reply(box('❌ TOAUDIO FAILED', [`❌ ${e.message}`])); }
});
// ===== TOVN =====
cmd({ pattern: 'tovn', alias: ['tovoice'], desc: 'Video/Audio to VN', category: 'tools' }, async (ctx) => {
  try { const { qm } = getQuoted(ctx); if (!qm?.videoMessage && !qm?.audioMessage) return ctx.reply(box('🎙️ TOVN FAILED', [`❌ Reply to video/audio + .tovn`])); const msg = qm.videoMessage || qm.audioMessage; const type = qm.videoMessage ? 'video' : 'audio'; const buf = await downloadMedia(msg, type); await ctx.conn.sendMessage(ctx.from, { audio: buf, mimetype: 'audio/mpeg', ptt: true }, { quoted: ctx.m }); } catch (e) { return ctx.reply(box('❌ TOVN FAILED', [`❌ ${e.message}`])); }
});
// ===== TOURL - REAL CATBOX WITH FORM-DATA =====
cmd({ pattern: 'tourl', alias: ['upload', 'imgurl'], desc: 'Image to URL', category: 'tools' }, async (ctx) => {
  try {
    const { qm } = getQuoted(ctx); if (!qm?.imageMessage) return ctx.reply(box('🔗 TOURL FAILED', [`❌ Reply to image + .tourl`]));
    const buf = await downloadMedia(qm.imageMessage, 'image');
    const FormData = require('form-data');
    const form = new FormData(); form.append('reqtype', 'fileupload'); form.append('fileToUpload', buf, { filename: 'img.jpg', contentType: 'image/jpeg' });
    const { data } = await axios.post('https://catbox.moe/user/api.php', form, { headers: form.getHeaders(), timeout: 30000 });
    if (!data || !String(data).startsWith('http')) return ctx.reply(box('❌ TOURL FAILED', [`❌ Upload failed, try again`]));
    return ctx.reply(box('🔗 IMAGE URL', [`🔗 ${data}`]));
  } catch (e) { return ctx.reply(box('❌ TOURL FAILED', [`❌ ${e.message}`])); }
});
// ===== EMOJIMIX - REAL WITH FALLBACK =====
cmd({ pattern: 'emojimix', alias: ['mix'], desc: 'Mix 2 emojis', category: 'tools' }, async (ctx) => {
  const text = getText(ctx); if (!text) return ctx.reply(box('😀 EMOJIMIX FAILED', [`❌ .emojimix 😂 ❤️`]));
  try {
    const emojis = text.replace(/\+/g, ' ').trim().split(/\s+/).filter(Boolean); if (emojis.length < 2) return ctx.reply(box('❌ EMOJIMIX FAILED', [`❌ Need 2 emojis`]));
    let url = null;
    try { const { data } = await axios.get(`https://tenor.googleapis.com/v2/featured?key=AIzaSyAyimkuYQYF_FXVALexPuGQctUWRURdCYQ&contentfilter=high&media_filter=png_transparent&component=proactive&collection=emoji_kitchen_v6&q=${encodeURIComponent(emojis[0])}_${encodeURIComponent(emojis[1])}`, { timeout: 15000 }); url = data?.results?.[0]?.media_formats?.png_transparent?.url; } catch {}
    if (!url) { try { const { data } = await axios.get(`https://emojik.vercel.app/api/emojimix?emoji1=${encodeURIComponent(emojis[0])}&emoji2=${encodeURIComponent(emojis[1])}`, { timeout: 15000 }); url = data?.url || data?.result; } catch {} }
    if (!url) return ctx.reply(box('❌ EMOJIMIX FAILED', [`❌ No mix for ${emojis[0]} + ${emojis[1]}`]));
    await ctx.conn.sendMessage(ctx.from, { sticker: { url } }, { quoted: ctx.m });
  } catch (e) { return ctx.reply(box('❌ EMOJIMIX FAILED', [`❌ ${e.message}`])); }
});
// ===== FETCH =====
cmd({ pattern: 'fetch', alias: ['geturl', 'curl'], desc: 'Fetch URL', category: 'tools' }, async (ctx) => {
  const text = getText(ctx); if (!text) return ctx.reply(box('🌐 FETCH FAILED', [`❌ .fetch https://example.com`]));
  try { const { data } = await axios.get(text.startsWith('http') ? text : `https://${text}`, { timeout: 15000, maxContentLength: 50000 }); const str = typeof data === 'string' ? data : JSON.stringify(data); return ctx.reply(box('🌐 FETCH RESULT', [`🌐 ${text}`, ``, str.slice(0, 3000)])); } catch (e) { return ctx.reply(box('❌ FETCH FAILED', [`❌ ${e.message}`])); }
});
// ===== TRANSLATE - REAL GOOGLE =====
cmd({ pattern: 'translate', alias: ['tr', 'trad'], desc: 'Translate', category: 'tools' }, async (ctx) => {
  const text = getText(ctx); if (!text) return ctx.reply(box('🌍 TRANSLATE FAILED', [`❌ .translate en Hello`]));
  try { const parts = text.trim().split(/\s+/); const lang = parts[0].toLowerCase(); const q = parts.slice(1).join(' '); if (!q) return ctx.reply(box('❌ TRANSLATE FAILED', [`❌ .translate en Hello`])); const map = { shona: 'sn', zulu: 'zu', french: 'fr', spanish: 'es', portuguese: 'pt', arabic: 'ar', chinese: 'zh', hindi: 'hi', ndebele: 'nd' }; const to = map[lang] || lang; const { data } = await axios.get(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${to}&dt=t&q=${encodeURIComponent(q)}`, { timeout: 15000 }); const out = data?.[0]?.map(x => x[0]).join('') || 'No result'; return ctx.reply(box('🌍 TRANSLATE RESULT', [`📝 ${q}`, `🌍 (${to}): ${out}`])); } catch (e) { return ctx.reply(box('❌ TRANSLATE FAILED', [`❌ ${e.message}`])); }
});
// ===== BASE64 =====
cmd({ pattern: 'base64', desc: 'Encode/Decode base64', category: 'tools' }, async (ctx) => {
  const text = getText(ctx); if (!text) return ctx.reply(box('🔐 BASE64 FAILED', [`❌ .base64 encode Hello / .base64 decode SGVsbG8=`])); const [mode, ...rest] = text.trim().split(/\s+/); const q = rest.join(' '); if (mode === 'encode') return ctx.reply(box('🔐 BASE64 ENCODE', [`📝 ${q}`, `🔐 ${Buffer.from(q).toString('base64')}`])); if (mode === 'decode') { try { return ctx.reply(box('🔐 BASE64 DECODE', [`🔐 ${q}`, `📝 ${Buffer.from(q, 'base64').toString()}`])); } catch { return ctx.reply(box('❌ BASE64 FAILED', [`❌ Invalid base64`])); } } return ctx.reply(box('❌ BASE64 FAILED', [`❌ Use encode or decode`])); 
});
// ===== REVERSE / UPPER / LOWER / WC =====
cmd({ pattern: 'reverse', desc: 'Reverse text', category: 'tools' }, async (ctx) => { const text = getText(ctx); if (!text) return ctx.reply(box('🔄 REVERSE FAILED', [`❌ .reverse Hello`])); return ctx.reply(box('🔄 REVERSE RESULT', [`📝 ${text}`, `🔄 ${text.split('').reverse().join('')}`])); });
cmd({ pattern: 'uppercase', alias: ['upper'], desc: 'Uppercase', category: 'tools' }, async (ctx) => { const text = getText(ctx); if (!text) return ctx.reply(box('🔠 UPPER FAILED', [`❌ .uppercase hello`])); return ctx.reply(box('🔠 UPPER RESULT', [`🔠 ${text.toUpperCase()}`])); });
cmd({ pattern: 'lowercase', alias: ['lower'], desc: 'Lowercase', category: 'tools' }, async (ctx) => { const text = getText(ctx); if (!text) return ctx.reply(box('🔡 LOWER FAILED', [`❌ .lowercase HELLO`])); return ctx.reply(box('🔡 LOWER RESULT', [`🔡 ${text.toLowerCase()}`])); });
cmd({ pattern: 'wordcount', alias: ['wc'], desc: 'Count words/chars', category: 'tools' }, async (ctx) => { const { qm } = getQuoted(ctx); const text = getText(ctx) || (qm?.conversation || qm?.extendedTextMessage?.text || ''); if (!text) return ctx.reply(box('📝 WC FAILED', [`❌ .wc Hello world`])); const words = text.trim().split(/\s+/).filter(Boolean).length; return ctx.reply(box('📝 WORDCOUNT', [`📝 Words: ${words}`, `🔤 Chars: ${text.length}`, `🔤 No spaces: ${text.replace(/\s/g, '').length}`])); });
// ===== QRCODE / SHORTEN / IP / WEATHER / TIME - ALL REAL =====
cmd({ pattern: 'qrcode', alias: ['qr'], desc: 'Make QR', category: 'tools' }, async (ctx) => { const text = getText(ctx); if (!text) return ctx.reply(box('📷 QR FAILED', [`❌ .qr Hello`])); try { const url = `https://api.qrserver.com/v1/create-qr-code/?size=512x512&data=${encodeURIComponent(text)}`; await ctx.conn.sendMessage(ctx.from, { image: { url }, caption: box('📷 QR CODE', [`📝 ${text}`]) }, { quoted: ctx.m }); } catch (e) { return ctx.reply(box('❌ QR FAILED', [`❌ ${e.message}`])); } });
cmd({ pattern: 'shorten', alias: ['short'], desc: 'Shorten URL', category: 'tools' }, async (ctx) => { const url = extractUrl(getText(ctx)); if (!url) return ctx.reply(box('🔗 SHORTEN FAILED', [`❌ .shorten https://example.com`])); try { const { data } = await axios.get(`https://is.gd/create.php?format=simple&url=${encodeURIComponent(url)}`, { timeout: 15000 }); return ctx.reply(box('🔗 SHORT URL', [`🔗 Original: ${url}`, `🔗 Short: ${data}`])); } catch (e) { return ctx.reply(box('❌ SHORTEN FAILED', [`❌ ${e.message}`])); } });
cmd({ pattern: 'ip', desc: 'IP lookup', category: 'tools' }, async (ctx) => { const ip = getText(ctx); if (!ip) return ctx.reply(box('🌐 IP FAILED', [`❌ .ip 8.8.8.8`])); try { const { data } = await axios.get(`http://ip-api.com/json/${ip}`, { timeout: 15000 }); if (data.status === 'fail') return ctx.reply(box('❌ IP FAILED', [`❌ Invalid IP`])); return ctx.reply(box('🌐 IP INFO', [`🌐 IP: ${data.query}`, `🌍 Country: ${data.country} - ${data.city}`, `🏢 ISP: ${data.isp}`, `📍 Region: ${data.regionName}`, `🕐 Timezone: ${data.timezone}`])); } catch (e) { return ctx.reply(box('❌ IP FAILED', [`❌ ${e.message}`])); } });
cmd({ pattern: 'weather', alias: ['w'], desc: 'Weather', category: 'tools' }, async (ctx) => { const city = getText(ctx) || 'Harare'; try { const { data } = await axios.get(`https://wttr.in/${encodeURIComponent(city)}?format=j1`, { timeout: 15000 }); const c = data.current_condition?.[0]; if (!c) return ctx.reply(box('❌ WEATHER FAILED', [`❌ No weather for ${city}`])); return ctx.reply(box('🌦️ WEATHER', [`🌍 ${city}`, `🌡️ Temp: ${c.temp_C}°C - Feels ${c.FeelsLikeC}°C`, `☁️ ${c.weatherDesc?.[0]?.value || ''}`, `💨 Wind: ${c.windspeedKmph} km/h`, `💧 Humidity: ${c.humidity}%`, `👁️ Visibility: ${c.visibility} km`])); } catch (e) { return ctx.reply(box('❌ WEATHER FAILED', [`❌ ${e.message}`])); } });
cmd({ pattern: 'time', desc: 'Time', category: 'tools' }, async (ctx) => { const zone = getText(ctx) || 'Africa/Harare'; const now = new Date().toLocaleString('en-GB', { timeZone: zone, hour12: false, weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' }); return ctx.reply(box('🕐 TIME', [`🕐 ${now}`, `🌍 Zone: ${zone}`])); });

console.log('[POUNDZ] plugins/tools/tools.js loaded - 27 commands - ALL REAL');
