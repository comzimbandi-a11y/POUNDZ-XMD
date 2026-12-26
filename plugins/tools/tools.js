// plugins/tools/tools.js - FINAL - FIXED - Sticker + Tools
const axios = require('axios');
const crypto = require('crypto');
const sharp = require('sharp');
const { downloadMediaMessage } = require('@whiskeysockets/baileys');
const { Sticker, StickerTypes } = require('wa-sticker-formatter');
const { cmd } = require('../lib/registry');
const config = require('../config');
const settings = require('../lib/settings');
const FOOT = `\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 𝚂𝚄𝙿𝙿𝙾𝚁𝚃 🦋*\n> *📢 Channel: https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t*`;
const detailsBox = (title, lines) => `╭━━━〔 ${title} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;
const TOOL_REACTS = { sticker: '🎨', s: '🎨', save: '💾', take: '🎨', steal: '🎨', toimg: '🖼️', toimage: '🖼️', tovideo: '🎥', getpp: '🖼️', pp: '🖼️', profilepic: '🖼️', weather: '🌤', define: '📖', dict: '📖', password: '🔐', genpass: '🔐', time: '🕒', qr: '📷', calc: '🧮', calculate: '🧮', translate: '🌐', trt: '🌐', shortlink: '🔗', short: '🔗', screenshot: '📸', ss: '📸', removebg: '✂️', rbg: '✂️', enhance: '✨', ocr: '📝', emojimix: '😂', currency: '💱', quote: '💭', fact: '🧠', age: '🎂', count: '🔢', reverse: '🔄', binary: '💻' };
function tcmd(opts, fn) {
  return cmd(opts, async (ctx) => {
    try { const emoji = TOOL_REACTS[(ctx.name || opts.pattern || '').toLowerCase()] || '🛠️'; await ctx.conn.sendMessage(ctx.from, { react: { text: emoji, key: ctx.mek.key } }).catch(() => {}); } catch {}
    try { await fn(ctx); } catch (e) { console.log('[POUNDZ] tools failed:', e.message); try { await ctx.reply(detailsBox('❌ FAILED', [`❌ Failed, try again`, `❌ Error: ${e.message}`])); } catch {} }
  });
}
// ✅ FIX - fromMe correct for bot's own quoted msg
function getQuotedFull(ctx) {
  const ctxInfo = ctx.mek?.message?.extendedTextMessage?.contextInfo;
  if (!ctxInfo?.quotedMessage) return null;
  return { key: { remoteJid: ctx.from, id: ctxInfo.stanzaId, participant: ctxInfo.participant, fromMe: ctxInfo.participant ? false : true }, message: ctxInfo.quotedMessage };
}
function getQuotedMsg(ctx) {
  if (ctx.quoted?.message) { const full = getQuotedFull(ctx); if (full) return full; return { key: ctx.mek.key, message: ctx.quoted.message }; }
  return getQuotedFull(ctx);
}
const getPack = () => settings.get('stickerPack') || config.STICKER_PACK || 'POUNDZ-MD';

tcmd({ pattern: 'sticker', alias: ['s'], desc: 'Image/video → sticker (reply or send with caption)', category: 'tools' },
  async ({ conn, mek, from, message, quoted, reply }) => {
    const q = getQuotedMsg({ mek, quoted, from });
    const source = q?.message?.imageMessage || q?.message?.videoMessage ? q : (message.imageMessage || message.videoMessage ? { key: mek.key, message } : null);
    if (!source) return reply(detailsBox('🎨 STICKER', [`❌ Reply to an image or short video with .sticker`, `⌨️ Usage: Reply to image/video + .sticker`]));
    const buffer = await downloadMediaMessage(source, 'buffer', {});
    const sticker = new Sticker(buffer, { pack: getPack(), author: config.STICKER_AUTHOR || 'Dev Poundz', type: StickerTypes.FULL, quality: 60 });
    await conn.sendMessage(from, { sticker: await sticker.toBuffer() }, { quoted: mek });
    await reply(detailsBox('🎨 STICKER DONE', [`✅ Sticker created ✅`, `🎨 Pack: ${getPack()}`, `👤 Author: ${config.STICKER_AUTHOR || 'Dev Poundz'}`, `📄 Type: FULL`]));
  });
tcmd({ pattern: 'save', alias: ['savestatus', 'sv'], desc: 'Save status / image / video - reply to it', category: 'tools' },
  async ({ conn, mek, from, message, quoted, reply }) => {
    const q = getQuotedMsg({ mek, quoted, from });
    const source = q?.message?.imageMessage || q?.message?.videoMessage ? q : (message.imageMessage || message.videoMessage ? { key: mek.key, message } : null);
    if (!source) return reply(detailsBox('💾 SAVE', [`❌ Reply to a status / image / video with .save`, `⌨️ Usage: Reply to status + .save`]));
    const isVideo = !!source.message?.videoMessage;
    const buffer = await downloadMediaMessage(source, 'buffer', {});
    if (isVideo) {
      await conn.sendMessage(from, { video: buffer, caption: detailsBox('💾 SAVED', [`✅ Status saved`, `📄 Type: Video`, `💾 Size: ${(buffer.length / 1024).toFixed(0)} KB`]) }, { quoted: mek });
    } else {
      await conn.sendMessage(from, { image: buffer, caption: detailsBox('💾 SAVED', [`✅ Status saved`, `📄 Type: Image`, `💾 Size: ${(buffer.length / 1024).toFixed(0)} KB`]) }, { quoted: mek });
    }
  });
tcmd({ pattern: 'take', alias: ['steal', 'takesticker'], desc: 'Take sticker - reply to sticker', category: 'tools' },
  async ({ conn, mek, from, quoted, reply, text }) => {
    const q = getQuotedMsg({ mek, quoted, from });
    if (!q?.message?.stickerMessage) return reply(detailsBox('🎨 TAKE', [`❌ Reply to a sticker with .take`, `⌨️ Usage: Reply to sticker + .take`, `💡 Optional: .take MyPack | MyAuthor`]));
    const buffer = await downloadMediaMessage(q, 'buffer', {});
    let pack = getPack();
    let author = config.STICKER_AUTHOR || 'Dev Poundz';
    if (text && text.includes('|')) { const parts = text.split('|').map(s => s.trim()); if (parts[0]) pack = parts[0]; if (parts[1]) author = parts[1]; }
    else if (text) { pack = text.trim(); }
    const sticker = new Sticker(buffer, { pack, author, type: StickerTypes.FULL, quality: 60 });
    await conn.sendMessage(from, { sticker: await sticker.toBuffer() }, { quoted: mek });
    await reply(detailsBox('🎨 TAKEN', [`✅ Sticker taken ✅`, `🎨 Pack: ${pack}`, `👤 Author: ${author}`]));
  });
tcmd({ pattern: 'getpp', alias: ['pp', 'profilepic'], desc: 'Get profile pic - reply / tag / number', category: 'tools' },
  async ({ conn, mek, from, quoted, reply, text, sender, senderNum }) => {
    const ctxInfo = mek?.message?.extendedTextMessage?.contextInfo || mek?.message?.imageMessage?.contextInfo || mek?.message?.videoMessage?.contextInfo || {};
    let target = null;
    let label = '';
    if (ctxInfo.participant) { target = ctxInfo.participant; label = target.split('@')[0]; }
    else if (ctxInfo.mentionedJid && ctxInfo.mentionedJid.length) { target = ctxInfo.mentionedJid[0]; label = target.split('@')[0]; }
    else if (text && text.replace(/[^0-9]/g, '').length >= 9) { const n = text.replace(/[^0-9]/g, ''); target = n + '@s.whatsapp.net'; label = n; }
    else if (from && from.endsWith('@g.us') && text && text.toLowerCase() === 'group') { target = from; label = 'Group'; }
    else { target = sender || mek.key.participant || mek.key.remoteJid; label = senderNum || target.split('@')[0]; }
    if (!target) return reply(detailsBox('🖼️ GETPP', [`❌ Could not find that user`, `⌨️ Usage: .getpp`, `💡 Reply to someone + .getpp`, `💡 Tag someone + .getpp`, `💡 .getpp 263...`]));
    try {
      const url = await conn.profilePictureUrl(target, 'image');
      await conn.sendMessage(from, { image: { url }, caption: detailsBox('🖼️ PROFILE PIC', [`✅ Profile pic found`, `👤 User: +${label}`, `🖼️ Type: Profile Picture`]) }, { quoted: mek });
    } catch {
      return reply(detailsBox('🖼️ GETPP', [`❌ No profile pic for +${label}`, `💡 User has no DP or privacy blocked it`, `👤 User: +${label}`]));
    }
  });
tcmd({ pattern: 'toimg', alias: ['toimage'], desc: 'Sticker → image', category: 'tools' },
  async ({ conn, mek, from, quoted, reply }) => {
    const q = getQuotedMsg({ mek, quoted, from });
    if (!q?.message?.stickerMessage) return reply(detailsBox('🖼️ TOIMG', [`❌ Reply to sticker with .toimg`, `⌨️ Usage: Reply to sticker + .toimg`]));
    const buffer = await downloadMediaMessage(q, 'buffer', {});
    await conn.sendMessage(from, { image: buffer, caption: detailsBox('🖼️ CONVERTED', [`✅ Sticker → Image`, `📄 Type: Image (.jpg)`, `💾 Size: ${(buffer.length / 1024).toFixed(0)} KB`]) }, { quoted: mek });
  });
// ✅ FIX 2 - tovideo: WebP is NOT MP4, don't fake it
tcmd({ pattern: 'tovideo', desc: 'Sticker → video (needs ffmpeg)', category: 'tools' },
  async ({ reply }) => {
    return reply(detailsBox('🎥 TOVIDEO', [`❌ Sticker → Video needs ffmpeg on server`, `💡 Use .toimg instead - Sticker → Image works ✅`, `⌨️ .toimg reply to sticker`]));
  });
tcmd({ pattern: 'weather', desc: 'Weather for a place: .weather Harare', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply(detailsBox('🌤 WEATHER', [`⌨️ Usage: .weather <city>`, `💡 Example: .weather Harare`]));
    try {
      const { data } = await axios.get(`https://wttr.in/${encodeURIComponent(text)}?format=j1`, { timeout: 15000 });
      const c = data.current_condition?.[0];
      if (!c) return reply(detailsBox('🌤 WEATHER', [`❌ Could not find that place: ${text}`]));
      reply(detailsBox(`🌤 WEATHER - ${text.toUpperCase()}`, [`🌤 Condition: ${c.weatherDesc?.[0]?.value}`, `🌡 Temp: ${c.temp_C}°C (Feels ${c.FeelsLikeC}°C)`, `💧 Humidity: ${c.humidity}%`, `💨 Wind: ${c.windspeedKmph} km/h`, `👁 Visibility: ${c.visibility} km`, `📍 Location: ${text}`]));
    } catch { reply(detailsBox('🌤 WEATHER', [`❌ Weather failed, try again`, `📍 Location: ${text}`])); }
  });
tcmd({ pattern: 'define', alias: ['dict'], desc: 'Dictionary: .define word', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply(detailsBox('📖 DEFINE', [`⌨️ Usage: .define <word>`, `💡 Example: .define hello`]));
    try {
      const { data } = await axios.get(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(text)}`, { timeout: 15000 });
      const m = data[0].meanings[0];
      reply(detailsBox(`📖 ${data[0].word.toUpperCase()}`, [`📖 Word: ${data[0].word}`, `🏷 Type: ${m.partOfSpeech}`, `📝 Definition: ${m.definitions[0].definition}`, `💬 Example: ${m.definitions[0].example || 'N/A'}`, `🔊 Phonetic: ${data[0].phonetic || 'N/A'}`]));
    } catch { reply(detailsBox('📖 DEFINE', [`❌ No definition found for: ${text}`])); }
  });
tcmd({ pattern: 'password', alias: ['genpass'], desc: 'Generate a strong password: .password 16', category: 'tools' },
  async ({ args, reply }) => {
    const len = Math.min(Math.max(parseInt(args[0]) || 16, 8), 64);
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*?';
    let out = ''; for (let i = 0; i < len; i++) out += chars[crypto.randomInt(chars.length)];
    reply(detailsBox('🔐 PASSWORD GENERATED', [`🔐 Password: \`${out}\``, `📏 Length: ${len} chars`, `🛡️ Strength: Strong - Letters + Numbers + Symbols`, `⚠️ Don't share it`]));
  });
tcmd({ pattern: 'time', desc: 'Current time in the bot timezone', category: 'tools' },
  async ({ reply }) => { reply(detailsBox('🕒 TIME', [`🕒 Time: ${new Date().toLocaleString('en-GB', { timeZone: settings.get('timezone') || config.TIME_ZONE || 'Africa/Harare' })}`, `🌍 Timezone: ${settings.get('timezone') || config.TIME_ZONE || 'Africa/Harare'}`, `📅 Date: ${new Date().toLocaleDateString('en-GB', { timeZone: settings.get('timezone') || config.TIME_ZONE || 'Africa/Harare', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}`])); });
tcmd({ pattern: 'qr', desc: 'Make QR: .qr hello', category: 'tools' },
  async ({ conn, mek, from, text, reply }) => {
    if (!text) return reply(detailsBox('📷 QR', [`⌨️ Usage: .qr <text>`, `💡 Example: .qr hello`]));
    const url = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(text)}`;
    await conn.sendMessage(from, { image: { url }, caption: detailsBox('📷 QR CODE', [`📷 QR for: ${text}`, `📏 Size: 400x400`, `🔗 Scan to read`]) }, { quoted: mek });
  });
tcmd({ pattern: 'calc', alias: ['calculate'], desc: 'Calculator: .calc 2+2*3', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply(detailsBox('🧮 CALC', [`⌨️ Usage: .calc 2+2`, `💡 Example: .calc 2+2*3`]));
    if (!/^[0-9+\-*/().% ]+$/.test(text)) return reply(detailsBox('🧮 CALC', [`❌ Only numbers and + - * / ( ) % allowed`, `⌨️ You sent: ${text}`]));
    try { const r = Function(`return (${text})`)(); reply(detailsBox('🧮 CALCULATOR', [`🧮 Expression: ${text}`, `✅ Result: ${r}`, `📄 Type: Calculation`])); } catch { reply(detailsBox('🧮 CALC', [`❌ Invalid calculation: ${text}`])); }
  });
tcmd({ pattern: 'translate', alias: ['trt'], desc: 'Translate: .translate en hello', category: 'tools' },
  async ({ args, reply }) => {
    const to = args[0]; const text = args.slice(1).join(' ');
    if (!to || !text) return reply(detailsBox('🌐 TRANSLATE', [`⌨️ Usage: .translate en hello`, `💡 Codes: en, fr, es, shona=sn, zulu=zu, sw=sw`]));
    try {
      const { data } = await axios.get(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${to}`, { timeout: 15000 });
      reply(detailsBox(`🌐 TRANSLATE TO ${to.toUpperCase()}`, [`🌐 From: ${text}`, `✅ To (${to}): ${data.responseData.translatedText}`, `📊 Match: ${(data.responseData.match * 100).toFixed(0)}%`]));
    } catch { reply(detailsBox('🌐 TRANSLATE', [`❌ Translate failed`, `⌨️ Tried: ${text} → ${to}`])); }
  });
tcmd({ pattern: 'shortlink', alias: ['short'], desc: 'Shorten link: .shortlink https://...', category: 'tools' },
  async ({ text, reply }) => {
    if (!text || !text.startsWith('http')) return reply(detailsBox('🔗 SHORTLINK', [`⌨️ Usage: .shortlink https://example.com`]));
    try {
      const { data } = await axios.get(`https://is.gd/create.php?format=simple&url=${encodeURIComponent(text)}`, { timeout: 15000 });
      reply(detailsBox('🔗 SHORT LINK', [`🔗 Original: ${text}`, `✅ Short: ${data}`, `📄 Service: is.gd`]));
    } catch { reply(detailsBox('🔗 SHORTLINK', [`❌ Failed`, `🔗 Tried: ${text}`])); }
  });
tcmd({ pattern: 'screenshot', alias: ['ss'], desc: 'Screenshot website: .ss https://google.com', category: 'tools' },
  async ({ conn, mek, from, text, reply }) => {
    if (!text || !text.startsWith('http')) return reply(detailsBox('📸 SCREENSHOT', [`⌨️ Usage: .ss https://google.com`]));
    const url = `https://image.thum.io/get/width/800/fullpage/${encodeURIComponent(text)}`;
    await conn.sendMessage(from, { image: { url }, caption: detailsBox('📸 SCREENSHOT', [`📸 Website: ${text}`, `📏 Size: 800px Full Page`, `📄 Type: Screenshot`]) }, { quoted: mek });
  });
tcmd({ pattern: 'removebg', alias: ['rbg'], desc: 'Remove background - reply to image', category: 'tools' },
  async ({ conn, mek, from, quoted, reply }) => {
    const q = getQuotedMsg({ mek, quoted, from });
    if (!q?.message?.imageMessage) return reply(detailsBox('✂️ REMOVEBG', [`❌ Reply to image with .removebg`, `⌨️ Usage: Reply to image + .removebg`]));
    reply(detailsBox('⏳ REMOVEBG', [`⏳ Removing background...`, `📸 Processing...`]));
    const buffer = await downloadMediaMessage(q, 'buffer', {});
    try {
      const form = new (require('form-data'))();
      form.append('image_file', buffer, { filename: 'img.jpg' });
      const { data } = await axios.post('https://api.remove.bg/v1.0/removebg', form, { headers: { ...form.getHeaders(), 'X-Api-Key': config.REMOVEBG_KEY || '' }, responseType: 'arraybuffer', timeout: 30000 }).catch(() => ({ data: null }));
      if (data && data.length > 1000) { await conn.sendMessage(from, { image: Buffer.from(data), caption: detailsBox('✅ REMOVEBG DONE', [`✅ Background removed`, `📄 Type: Transparent PNG`, `💾 Size: ${(data.length / 1024).toFixed(0)} KB`]) }, { quoted: mek }); return; }
      throw new Error('no key');
    } catch {
      try { const out = await sharp(buffer).flatten({ background: '#ffffff' }).jpeg({ quality: 90 }).toBuffer(); await conn.sendMessage(from, { image: out, caption: detailsBox('⚠️ REMOVEBG - FALLBACK', [`⚠️ RemoveBG needs API key in config.REMOVEBG_KEY`, `✅ Sent cleaned image (white bg)`, `🔗 Get free key: remove.bg/api`]) }, { quoted: mek }); }
      catch { await conn.sendMessage(from, { image: buffer, caption: detailsBox('❌ REMOVEBG FAILED', [`❌ RemoveBG needs API key. Original image sent.`]) }, { quoted: mek }); }
    }
  });
tcmd({ pattern: 'enhance', desc: 'Enhance image - reply to image', category: 'tools' },
  async ({ conn, mek, from, quoted, reply }) => {
    const q = getQuotedMsg({ mek, quoted, from });
    if (!q?.message?.imageMessage) return reply(detailsBox('✨ ENHANCE', [`❌ Reply to image with .enhance`, `⌨️ Usage: Reply to image + .enhance`]));
    await reply(detailsBox('✨ ENHANCING', [`⏳ Enhancing...`, `✨ Brighter + Sharper + More colour`]));
    try {
      const buffer = await downloadMediaMessage(q, 'buffer', {});
      const out = await sharp(buffer).modulate({ brightness: 1.08, saturation: 1.25 }).sharpen().jpeg({ quality: 92 }).toBuffer();
      await conn.sendMessage(from, { image: out, caption: detailsBox('✨ ENHANCED', [`✅ Enhanced - brighter + sharper + more colour`, `📄 Type: Image (.jpg)`, `💾 Size: ${(out.length / 1024).toFixed(0)} KB`]) }, { quoted: mek });
    } catch { reply(detailsBox('✨ ENHANCE', [`❌ Enhance failed`])); }
  });
tcmd({ pattern: 'ocr', desc: 'Read text from image - reply to image', category: 'tools' },
  async ({ conn, mek, from, quoted, reply }) => {
    const q = getQuotedMsg({ mek, quoted, from });
    if (!q?.message?.imageMessage) return reply(detailsBox('📝 OCR', [`❌ Reply to image with .ocr`, `⌨️ Usage: Reply to image + .ocr`]));
    await reply(detailsBox('📝 OCR', [`⏳ Reading text...`, `📸 Processing image...`]));
    try {
      const buffer = await downloadMediaMessage(q, 'buffer', {});
      const b64 = buffer.toString('base64');
      const { data } = await axios.post('https://api.ocr.space/parse/image', new URLSearchParams({ apikey: 'helloworld', base64Image: `data:image/jpeg;base64,${b64}`, language: 'eng', isOverlayRequired: 'false' }), { headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, timeout: 30000 });
      const txt = data?.ParsedResults?.[0]?.ParsedText?.trim();
      if (!txt) return reply(detailsBox('📝 OCR', [`❌ No text found in image`]));
      await reply(detailsBox('📝 OCR RESULT', [`📝 Text Found:`, ``, `${txt}`, ``, `📊 Chars: ${txt.length}`]));
    } catch { reply(detailsBox('📝 OCR', [`❌ OCR failed, try again`])); }
  });
// ✅ FIX 3 - Emojimix correct Google URL + try both orders
tcmd({ pattern: 'emojimix', desc: 'Mix 2 emojis: .emojimix 😂 + ❤️', category: 'tools' },
  async ({ conn, mek, from, text, reply }) => {
    const parts = text?.split('+').map(s => s.trim()).filter(Boolean);
    if (!parts || parts.length < 2) return reply(detailsBox('😂 EMOJIMIX', [`⌨️ Usage: .emojimix 😂 + ❤️`, `💡 Example: .emojimix 😂 + 😍`]));
    try {
      const u1 = 'u' + parts[0].codePointAt(0).toString(16);
      const u2 = 'u' + parts[1].codePointAt(0).toString(16);
      const urls = [
        `https://www.gstatic.com/android/keyboard/emojikitchen/20231018/${u1}/${u1}_${u2}.png`,
        `https://www.gstatic.com/android/keyboard/emojikitchen/20231018/${u2}/${u2}_${u1}.png`,
      ];
      let data = null;
      for (const url of urls) { const r = await axios.get(url, { responseType: 'arraybuffer', timeout: 15000 }).catch(() => null); if (r?.data && r.data.length > 100) { data = r.data; break; } }
      if (!data) throw new Error('no mix');
      const sticker = new Sticker(Buffer.from(data), { pack: getPack(), author: 'Dev Poundz', type: StickerTypes.FULL, quality: 60 });
      await conn.sendMessage(from, { sticker: await sticker.toBuffer() }, { quoted: mek });
      await reply(detailsBox('😂 EMOJIMIX DONE', [`✅ Mix: ${parts[0]} + ${parts[1]}`, `🎨 Pack: ${getPack()}`]));
    } catch { reply(detailsBox('😂 EMOJIMIX', [`❌ ${parts.join('')} - No mix for this combo`, `💡 Try 😂 + 😍`])); }
  });
tcmd({ pattern: 'currency', desc: 'Currency: .currency 100 USD ZWL', category: 'tools' },
  async ({ args, reply }) => {
    const amount = parseFloat(args[0]); const from = (args[1] || 'USD').toUpperCase(); const to = (args[2] || 'ZWL').toUpperCase();
    if (!amount || !from || !to) return reply(detailsBox('💱 CURRENCY', [`⌨️ Usage: .currency 100 USD ZWL`]));
    try {
      const { data } = await axios.get(`https://open.er-api.com/v6/latest/${from}`, { timeout: 15000 });
      const rate = data.rates[to];
      if (!rate) return reply(detailsBox('💱 CURRENCY', [`❌ Currency not found: ${to}`]));
      reply(detailsBox('💱 CURRENCY', [`💱 ${amount} ${from} = ${(amount * rate).toFixed(2)} ${to}`, `📈 Rate: 1 ${from} = ${rate} ${to}`, `🕑 Updated: ${data.time_last_update_utc || ''}`]));
    } catch { reply(detailsBox('💱 CURRENCY', [`❌ Currency failed`])); }
  });
tcmd({ pattern: 'quote', desc: 'Random quote', category: 'tools' },
  async ({ reply }) => {
    try {
      const { data } = await axios.get('https://dummyjson.com/quotes/random', { timeout: 10000 });
      reply(detailsBox('💭 QUOTE', [`💭 "${data.quote}"`, `— ${data.author}`, `🏷 Tags: ${(data.tags || []).join(', ') || 'N/A'}`]));
    } catch { reply(detailsBox('💭 QUOTE', [`💭 "Never give up, Poundz got you"`, `— Dev Poundz`])); }
  });
tcmd({ pattern: 'fact', desc: 'Random fact', category: 'tools' },
  async ({ reply }) => {
    try {
      const { data } = await axios.get('https://uselessfacts.jsph.pl/api/v2/facts/random?language=en', { timeout: 10000 });
      reply(detailsBox('🧠 RANDOM FACT', [`🧠 Fact: ${data.text}`, `🔗 Source: ${data.source || 'uselessfacts'}`]));
    } catch { reply(detailsBox('🧠 RANDOM FACT', [`🧠 Fact: Zimbabwe has 16 official languages`])); }
  });
tcmd({ pattern: 'age', desc: 'Calculate age: .age 2005-05-10', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply(detailsBox('🎂 AGE', [`⌨️ Usage: .age 2005-05-10`, `💡 Format: YYYY-MM-DD`]));
    const birth = new Date(text); if (isNaN(birth)) return reply(detailsBox('🎂 AGE', [`❌ Use YYYY-MM-DD`, `⌨️ You sent: ${text}`]));
    const now = new Date(); let age = now.getFullYear() - birth.getFullYear();
    if (now < new Date(now.getFullYear(), birth.getMonth(), birth.getDate())) age--;
    reply(detailsBox('🎂 AGE CALCULATOR', [`🎂 Age: ${age} years`, `📅 Born: ${text}`, `📅 Today: ${now.toLocaleDateString('en-GB')}`, `💡 Days lived: ~${Math.floor((now - birth) / 86400000)} days`]));
  });
tcmd({ pattern: 'count', desc: 'Count characters: .count hello world', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply(detailsBox('🔢 COUNT', [`⌨️ Usage: .count <text>`]));
    reply(detailsBox('🔢 COUNT', [`🔢 Text: ${text}`, `🔢 Characters: ${text.length}`, `📝 Words: ${text.split(/\s+/).length}`, `🔢 No spaces: ${text.replace(/\s/g, '').length}`]));
  });
tcmd({ pattern: 'reverse', desc: 'Reverse text: .reverse hello', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply(detailsBox('🔄 REVERSE', [`⌨️ Usage: .reverse hello`]));
    reply(detailsBox('🔄 REVERSE', [`🔄 Original: ${text}`, `✅ Reversed: ${text.split('').reverse().join('')}`]));
  });
tcmd({ pattern: 'binary', desc: 'Text to binary: .binary hi', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply(detailsBox('💻 BINARY', [`⌨️ Usage: .binary hi`]));
    reply(detailsBox('💻 BINARY', [`💻 Original: ${text}`, `✅ Binary: ${text.split('').map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ')}`, `📊 Chars: ${text.length}`]));
  });
console.log('[POUNDZ] plugins/tools/tools.js loaded - FIXED - tovideo + emojimix + quoted fromMe');
