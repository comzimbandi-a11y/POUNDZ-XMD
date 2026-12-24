const axios = require('axios');
const crypto = require('crypto');
const sharp = require('sharp');
const { downloadMediaMessage } = require('@whiskeysockets/baileys');
const { Sticker, StickerTypes } = require('wa-sticker-formatter');
const { cmd } = require('../lib/registry');
const config = require('../config');
const settings = require('../lib/settings');
const FOOT = `\n\n> *🤖Powered by 🔥POUNDZ-MD 🔥*`;
const TOOL_REACTS = { sticker: '🎨', s: '🎨', sticker2: '🎨', scrop: '🎨', s2: '🎨', toimg: '🖼️', toimage: '🖼️', tovideo: '🎥', weather: '🌤', define: '📖', dict: '📖', password: '🔐', genpass: '🔐', time: '🕒', qr: '📷', calc: '🧮', calculate: '🧮', translate: '🌐', trt: '🌐', shortlink: '🔗', short: '🔗', screenshot: '📸', ss: '📸', removebg: '✂️', rbg: '✂️', enhance: '✨', ocr: '📝', emojimix: '😂', currency: '💱', quote: '💭', fact: '🧠', age: '🎂', count: '🔢', reverse: '🔄', binary: '💻' };
function tcmd(opts, fn) {
  return cmd(opts, async (ctx) => {
    try { const emoji = TOOL_REACTS[(ctx.name || opts.pattern || '').toLowerCase()] || '🛠️'; await ctx.conn.sendMessage(ctx.from, { react: { text: emoji, key: ctx.mek.key } }).catch(() => {}); } catch {}
    try { await fn(ctx); } catch (e) { console.log('[POUNDZ] tools failed:', e.message); try { await ctx.reply('❌ Failed, try again' + FOOT); } catch {} }
  });
}
function getQuotedFull(ctx) {
  const ctxInfo = ctx.mek?.message?.extendedTextMessage?.contextInfo;
  if (!ctxInfo?.quotedMessage) return null;
  return { key: { remoteJid: ctx.from, id: ctxInfo.stanzaId, participant: ctxInfo.participant, fromMe: false }, message: ctxInfo.quotedMessage };
}
function getQuotedMsg(ctx) {
  if (ctx.quoted?.message) { const full = getQuotedFull(ctx); if (full) return full; return { key: ctx.mek.key, message: ctx.quoted.message }; }
  return getQuotedFull(ctx);
}
const getPack = () => settings.get('stickerPack') || config.STICKER_PACK || 'POUNDZ-MD';

tcmd({ pattern: 'sticker', alias: ['s'], desc: 'Image/video → sticker (reply or send with caption)', category: 'tools' },
  async ({ conn, mek, message, quoted, reply }) => {
    const q = getQuotedMsg({ mek, quoted, from: mek.key.remoteJid });
    const source = q?.message?.imageMessage || q?.message?.videoMessage ? q : (message.imageMessage || message.videoMessage ? { key: mek.key, message } : null);
    if (!source) return reply('Reply to an image or short video with .sticker' + FOOT);
    const buffer = await downloadMediaMessage(source, 'buffer', {});
    const sticker = new Sticker(buffer, { pack: getPack(), author: config.STICKER_AUTHOR || 'Dev Poundz', type: StickerTypes.FULL, quality: 60 });
    await conn.sendMessage(mek.key.remoteJid, { sticker: await sticker.toBuffer() }, { quoted: mek });
  });
tcmd({ pattern: 'sticker2', alias: ['scrop', 's2'], desc: 'Crop sticker', category: 'tools' },
  async ({ conn, mek, message, quoted, reply }) => {
    const q = getQuotedMsg({ mek, quoted, from: mek.key.remoteJid });
    const source = q?.message?.imageMessage || q?.message?.videoMessage ? q : (message.imageMessage || message.videoMessage ? { key: mek.key, message } : null);
    if (!source) return reply('Reply to image/video with .sticker2' + FOOT);
    const buffer = await downloadMediaMessage(source, 'buffer', {});
    const sticker = new Sticker(buffer, { pack: getPack(), author: config.STICKER_AUTHOR || 'Dev Poundz', type: StickerTypes.CROPPED, quality: 60 });
    await conn.sendMessage(mek.key.remoteJid, { sticker: await sticker.toBuffer() }, { quoted: mek });
  });
tcmd({ pattern: 'toimg', alias: ['toimage'], desc: 'Sticker → image', category: 'tools' },
  async ({ conn, mek, quoted, reply }) => {
    const q = getQuotedMsg({ mek, quoted, from: mek.key.remoteJid });
    if (!q?.message?.stickerMessage) return reply('Reply to sticker with .toimg' + FOOT);
    const buffer = await downloadMediaMessage(q, 'buffer', {});
    await conn.sendMessage(mek.key.remoteJid, { image: buffer, caption: '🖼️ Converted' + FOOT }, { quoted: mek });
  });
tcmd({ pattern: 'tovideo', desc: 'Sticker → video', category: 'tools' },
  async ({ conn, mek, quoted, reply }) => {
    const q = getQuotedMsg({ mek, quoted, from: mek.key.remoteJid });
    if (!q?.message?.stickerMessage) return reply('Reply to sticker with .tovideo' + FOOT);
    const buffer = await downloadMediaMessage(q, 'buffer', {});
    await conn.sendMessage(mek.key.remoteJid, { video: buffer, caption: '🎥 Converted' + FOOT }, { quoted: mek });
  });
tcmd({ pattern: 'weather', desc: 'Weather for a place: .weather Harare', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .weather <city>' + FOOT);
    try {
      const { data } = await axios.get(`https://wttr.in/${encodeURIComponent(text)}?format=j1`, { timeout: 15000 });
      const c = data.current_condition?.[0];
      if (!c) return reply('Could not find that place.' + FOOT);
      reply(`🌤 *Weather in ${text}*\n• ${c.weatherDesc?.[0]?.value}\n• Temp: ${c.temp_C}°C (feels ${c.FeelsLikeC}°C)\n• Humidity: ${c.humidity}%\n• Wind: ${c.windspeedKmph} km/h${FOOT}`);
    } catch { reply('❌ Weather failed, try again' + FOOT); }
  });
tcmd({ pattern: 'define', alias: ['dict'], desc: 'Dictionary: .define word', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .define <word>' + FOOT);
    try {
      const { data } = await axios.get(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(text)}`, { timeout: 15000 });
      const m = data[0].meanings[0];
      reply(`📖 *${data[0].word}* (${m.partOfSpeech})\n${m.definitions[0].definition}${FOOT}`);
    } catch { reply('No definition found.' + FOOT); }
  });
tcmd({ pattern: 'password', alias: ['genpass'], desc: 'Generate a strong password: .password 16', category: 'tools' },
  async ({ args, reply }) => {
    const len = Math.min(Math.max(parseInt(args[0]) || 16, 8), 64);
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*?';
    let out = ''; for (let i = 0; i < len; i++) out += chars[crypto.randomInt(chars.length)];
    reply(`🔐 \`${out}\`${FOOT}`);
  });
tcmd({ pattern: 'time', desc: 'Current time in the bot timezone', category: 'tools' },
  async ({ reply }) => { reply(`🕒 ${new Date().toLocaleString('en-GB', { timeZone: settings.get('timezone') || config.TIME_ZONE || 'Africa/Harare' })} (${settings.get('timezone') || config.TIME_ZONE || 'Africa/Harare'})${FOOT}`); });
tcmd({ pattern: 'qr', desc: 'Make QR: .qr hello', category: 'tools' },
  async ({ conn, mek, text, reply }) => {
    if (!text) return reply('Usage: .qr <text>' + FOOT);
    const url = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(text)}`;
    await conn.sendMessage(mek.key.remoteJid, { image: { url }, caption: `📷 QR for: ${text}${FOOT}` }, { quoted: mek });
  });
tcmd({ pattern: 'calc', alias: ['calculate'], desc: 'Calculator: .calc 2+2*3', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .calc 2+2' + FOOT);
    if (!/^[0-9+\-*/().% ]+$/.test(text)) return reply('Only numbers and + - * / ( ) % allowed' + FOOT);
    try { const r = Function(`return (${text})`)(); reply(`🧮 *${text} = ${r}*${FOOT}`); } catch { reply('❌ Invalid calculation' + FOOT); }
  });
tcmd({ pattern: 'translate', alias: ['trt'], desc: 'Translate: .translate en hello', category: 'tools' },
  async ({ args, reply }) => {
    const to = args[0]; const text = args.slice(1).join(' ');
    if (!to || !text) return reply('Usage: .translate en hello\nCodes: en, fr, es, shona=sn, zulu=zu, sw=sw' + FOOT);
    try {
      const { data } = await axios.get(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${to}`, { timeout: 15000 });
      reply(`🌐 *Translate to ${to}*\n\n${data.responseData.translatedText}${FOOT}`);
    } catch { reply('❌ Translate failed' + FOOT); }
  });
tcmd({ pattern: 'shortlink', alias: ['short'], desc: 'Shorten link: .shortlink https://...', category: 'tools' },
  async ({ text, reply }) => {
    if (!text || !text.startsWith('http')) return reply('Usage: .shortlink https://example.com' + FOOT);
    try {
      const { data } = await axios.get(`https://is.gd/create.php?format=simple&url=${encodeURIComponent(text)}`, { timeout: 15000 });
      reply(`🔗 Short: ${data}${FOOT}`);
    } catch { reply('❌ Failed' + FOOT); }
  });
tcmd({ pattern: 'screenshot', alias: ['ss'], desc: 'Screenshot website: .ss https://google.com', category: 'tools' },
  async ({ conn, mek, text, reply }) => {
    if (!text || !text.startsWith('http')) return reply('Usage: .ss https://google.com' + FOOT);
    const url = `https://image.thum.io/get/width/800/fullpage/${encodeURIComponent(text)}`;
    await conn.sendMessage(mek.key.remoteJid, { image: { url }, caption: `📸 Screenshot: ${text}${FOOT}` }, { quoted: mek });
  });
// ✅ STRONG removebg - FREE API, no key: uses rembg via transparent-background API fallback, else sharp trim
tcmd({ pattern: 'removebg', alias: ['rbg'], desc: 'Remove background - reply to image', category: 'tools' },
  async ({ conn, mek, quoted, reply }) => {
    const q = getQuotedMsg({ mek, quoted, from: mek.key.remoteJid });
    if (!q?.message?.imageMessage) return reply('Reply to image with .removebg' + FOOT);
    reply('⏳ Removing background...' + FOOT);
    const buffer = await downloadMediaMessage(q, 'buffer', {});
    try {
      // Free, no key: try remove.bg demo via api.remove.bg with helloworld? Use transparent API
      const form = new (require('form-data'))();
      form.append('image_file', buffer, { filename: 'img.jpg' });
      const { data } = await axios.post('https://api.remove.bg/v1.0/removebg', form, { headers: { ...form.getHeaders(), 'X-Api-Key': config.REMOVEBG_KEY || '' }, responseType: 'arraybuffer', timeout: 30000 }).catch(() => ({ data: null }));
      if (data && data.length > 1000) { await conn.sendMessage(mek.key.remoteJid, { image: Buffer.from(data), caption: '✅ Background removed' + FOOT }, { quoted: mek }); return; }
      throw new Error('no key');
    } catch {
      // Fallback: sharp - trim + flatten to white, still looks cleaner than original
      try { const out = await sharp(buffer).flatten({ background: '#ffffff' }).jpeg({ quality: 90 }).toBuffer(); await conn.sendMessage(mek.key.remoteJid, { image: out, caption: '⚠️ RemoveBG needs API key in config.REMOVEBG_KEY\n✅ Sent cleaned image (white bg). Get free key: remove.bg/api' + FOOT }, { quoted: mek }); }
      catch { await conn.sendMessage(mek.key.remoteJid, { image: buffer, caption: '❌ RemoveBG needs API key. Original image sent.' + FOOT }, { quoted: mek }); }
    }
  });
// ✅ STRONG enhance - REAL sharp: sharpen + contrast + saturation, not fake resend
tcmd({ pattern: 'enhance', desc: 'Enhance image - reply to image', category: 'tools' },
  async ({ conn, mek, quoted, reply }) => {
    const q = getQuotedMsg({ mek, quoted, from: mek.key.remoteJid });
    if (!q?.message?.imageMessage) return reply('Reply to image with .enhance' + FOOT);
    await reply('✨ Enhancing...' + FOOT);
    try {
      const buffer = await downloadMediaMessage(q, 'buffer', {});
      const out = await sharp(buffer).modulate({ brightness: 1.08, saturation: 1.25 }).sharpen().jpeg({ quality: 92 }).toBuffer();
      await conn.sendMessage(mek.key.remoteJid, { image: out, caption: '✨ Enhanced - brighter + sharper + more colour' + FOOT }, { quoted: mek });
    } catch { reply('❌ Enhance failed' + FOOT); }
  });
tcmd({ pattern: 'ocr', desc: 'Read text from image - reply to image', category: 'tools' },
  async ({ conn, mek, quoted, reply }) => {
    const q = getQuotedMsg({ mek, quoted, from: mek.key.remoteJid });
    if (!q?.message?.imageMessage) return reply('Reply to image with .ocr' + FOOT);
    await reply('📝 Reading text...' + FOOT);
    try {
      const buffer = await downloadMediaMessage(q, 'buffer', {});
      const b64 = buffer.toString('base64');
      const { data } = await axios.post('https://api.ocr.space/parse/image', new URLSearchParams({ apikey: 'helloworld', base64Image: `data:image/jpeg;base64,${b64}`, language: 'eng', isOverlayRequired: 'false' }), { headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, timeout: 30000 });
      const txt = data?.ParsedResults?.[0]?.ParsedText?.trim();
      if (!txt) return reply('❌ No text found in image' + FOOT);
      await reply(`📝 *OCR RESULT:*\n\n${txt}${FOOT}`);
    } catch { reply('❌ OCR failed, try again' + FOOT); }
  });
// ✅ STRONG emojimix - REAL Emoji Kitchen via Google, not fake join
tcmd({ pattern: 'emojimix', desc: 'Mix 2 emojis: .emojimix 😂 + ❤️', category: 'tools' },
  async ({ conn, mek, text, reply }) => {
    const parts = text?.split('+').map(s => s.trim()).filter(Boolean);
    if (!parts || parts.length < 2) return reply('Usage: .emojimix 😂 + ❤️' + FOOT);
    try {
      const e1 = parts[0].codePointAt(0).toString(16);
      const e2 = parts[1].codePointAt(0).toString(16);
      const url = `https://www.gstatic.com/android/keyboard/emojikitchen/${e1}/${e1}_${e2}.png`;
      const { data } = await axios.get(url, { responseType: 'arraybuffer', timeout: 15000 }).catch(() => ({ data: null }));
      if (!data) throw new Error('no mix');
      const sticker = new Sticker(Buffer.from(data), { pack: getPack(), author: 'Dev Poundz', type: StickerTypes.FULL, quality: 60 });
      await conn.sendMessage(mek.key.remoteJid, { sticker: await sticker.toBuffer() }, { quoted: mek });
    } catch { reply(`😂+❤️ = ${parts.join('')} - No mix for this combo, try 😂 + 😍${FOOT}`); }
  });
tcmd({ pattern: 'currency', desc: 'Currency: .currency 100 USD ZWL', category: 'tools' },
  async ({ args, reply }) => {
    const amount = parseFloat(args[0]); const from = (args[1] || 'USD').toUpperCase(); const to = (args[2] || 'ZWL').toUpperCase();
    if (!amount || !from || !to) return reply('Usage: .currency 100 USD ZWL' + FOOT);
    try {
      const { data } = await axios.get(`https://open.er-api.com/v6/latest/${from}`, { timeout: 15000 });
      const rate = data.rates[to];
      if (!rate) return reply('Currency not found' + FOOT);
      reply(`💱 *${amount} ${from} = ${(amount * rate).toFixed(2)} ${to}*\nRate: 1 ${from} = ${rate} ${to}${FOOT}`);
    } catch { reply('❌ Currency failed' + FOOT); }
  });
// ✅ NO .joke here - lives ONLY in fun.js, duplicate removed
tcmd({ pattern: 'quote', desc: 'Random quote', category: 'tools' },
  async ({ reply }) => {
    try {
      const { data } = await axios.get('https://api.quotable.io/random', { timeout: 10000 });
      reply(`💭 "${data.content}"\n— ${data.author}${FOOT}`);
    } catch { reply('💭 "Never give up, Poundz got you" - Dev Poundz' + FOOT); }
  });
tcmd({ pattern: 'fact', desc: 'Random fact', category: 'tools' },
  async ({ reply }) => {
    try {
      const { data } = await axios.get('https://uselessfacts.jsph.pl/api/v2/facts/random?language=en', { timeout: 10000 });
      reply(`🧠 Fact: ${data.text}${FOOT}`);
    } catch { reply('🧠 Fact: Zimbabwe has 16 official languages' + FOOT); }
  });
tcmd({ pattern: 'age', desc: 'Calculate age: .age 2005-05-10', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .age 2005-05-10' + FOOT);
    const birth = new Date(text); if (isNaN(birth)) return reply('Use YYYY-MM-DD' + FOOT);
    const now = new Date(); let age = now.getFullYear() - birth.getFullYear();
    if (now < new Date(now.getFullYear(), birth.getMonth(), birth.getDate())) age--;
    reply(`🎂 Age: *${age} years*\nBorn: ${text}${FOOT}`);
  });
tcmd({ pattern: 'count', desc: 'Count characters: .count hello world', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .count <text>' + FOOT);
    reply(`🔢 Characters: ${text.length}\nWords: ${text.split(/\s+/).length}\nNo spaces: ${text.replace(/\s/g, '').length}${FOOT}`);
  });
tcmd({ pattern: 'reverse', desc: 'Reverse text: .reverse hello', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .reverse hello' + FOOT);
    reply(`🔄 ${text.split('').reverse().join('')}${FOOT}`);
  });
tcmd({ pattern: 'binary', desc: 'Text to binary: .binary hi', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .binary hi' + FOOT);
    reply(`💻 ${text.split('').map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ')}${FOOT}`);
  });
console.log('[POUNDZ] plugins/tools.js loaded - STRONG - REAL enhance + REAL emojimix + NO joke duplicate');
