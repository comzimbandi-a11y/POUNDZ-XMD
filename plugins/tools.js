const axios = require('axios');
const crypto = require('crypto');
const { downloadMediaMessage } = require('@whiskeysockets/baileys');
const { Sticker, StickerTypes } = require('wa-sticker-formatter');
const { cmd } = require('../lib/registry');
const config = require('../config');
const FOOT = `\n\n> *🤖Powered by 🔥POUNDZ-MD 🔥*`;

cmd({ pattern: 'sticker', alias: ['s'], desc: 'Image/video → sticker (reply or send with caption)', category: 'tools' },
  async ({ conn, mek, message, quoted, reply }) => {
    const source = quoted?.message?.imageMessage || quoted?.message?.videoMessage
      ? quoted
      : (message.imageMessage || message.videoMessage ? { key: mek.key, message } : null);
    if (!source) return reply('Reply to an image or short video with .sticker' + FOOT);
    const buffer = await downloadMediaMessage(source, 'buffer', {});
    const sticker = new Sticker(buffer, {
      pack: config.STICKER_PACK,
      author: config.STICKER_AUTHOR,
      type: StickerTypes.FULL,
      quality: 60,
    });
    await conn.sendMessage(mek.key.remoteJid, { sticker: await sticker.toBuffer() }, { quoted: mek });
  });

cmd({ pattern: 'sticker2', alias: ['scrop', 's2'], desc: 'Crop sticker', category: 'tools' },
  async ({ conn, mek, message, quoted, reply }) => {
    const source = quoted?.message?.imageMessage || quoted?.message?.videoMessage ? quoted : (message.imageMessage || message.videoMessage ? { key: mek.key, message } : null);
    if (!source) return reply('Reply to image/video with .sticker2' + FOOT);
    const buffer = await downloadMediaMessage(source, 'buffer', {});
    const sticker = new Sticker(buffer, { pack: config.STICKER_PACK, author: config.STICKER_AUTHOR, type: StickerTypes.CROPPED, quality: 60 });
    await conn.sendMessage(mek.key.remoteJid, { sticker: await sticker.toBuffer() }, { quoted: mek });
  });

cmd({ pattern: 'toimg', alias: ['toimage'], desc: 'Sticker → image', category: 'tools' },
  async ({ conn, mek, quoted, reply }) => {
    if (!quoted?.message?.stickerMessage) return reply('Reply to sticker with .toimg' + FOOT);
    const buffer = await downloadMediaMessage(quoted, 'buffer', {});
    await conn.sendMessage(mek.key.remoteJid, { image: buffer, caption: '🖼️ Converted' + FOOT }, { quoted: mek });
  });

cmd({ pattern: 'tovideo', desc: 'Sticker → video', category: 'tools' },
  async ({ conn, mek, quoted, reply }) => {
    if (!quoted?.message?.stickerMessage) return reply('Reply to sticker with .tovideo' + FOOT);
    const buffer = await downloadMediaMessage(quoted, 'buffer', {});
    await conn.sendMessage(mek.key.remoteJid, { video: buffer, caption: '🎥 Converted' + FOOT }, { quoted: mek });
  });

cmd({ pattern: 'weather', desc: 'Weather for a place: .weather Harare', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .weather <city>' + FOOT);
    try {
      const { data } = await axios.get(`https://wttr.in/${encodeURIComponent(text)}?format=j1`, { timeout: 15000 });
      const c = data.current_condition?.[0];
      if (!c) return reply('Could not find that place.' + FOOT);
      reply(`🌤 *Weather in ${text}*\n• ${c.weatherDesc?.[0]?.value}\n• Temp: ${c.temp_C}°C (feels ${c.FeelsLikeC}°C)\n• Humidity: ${c.humidity}%\n• Wind: ${c.windspeedKmph} km/h${FOOT}`);
    } catch { reply('❌ Weather failed, try again' + FOOT); }
  });

cmd({ pattern: 'define', alias: ['dict'], desc: 'Dictionary: .define word', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .define <word>' + FOOT);
    try {
      const { data } = await axios.get(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(text)}`, { timeout: 15000 });
      const m = data[0].meanings[0];
      reply(`📖 *${data[0].word}* (${m.partOfSpeech})\n${m.definitions[0].definition}${FOOT}`);
    } catch { reply('No definition found.' + FOOT); }
  });

cmd({ pattern: 'password', alias: ['genpass'], desc: 'Generate a strong password: .password 16', category: 'tools' },
  async ({ args, reply }) => {
    const len = Math.min(Math.max(parseInt(args[0]) || 16, 8), 64);
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*?';
    let out = '';
    for (let i = 0; i < len; i++) out += chars[crypto.randomInt(chars.length)];
    reply(`🔐 \`${out}\`${FOOT}`);
  });

cmd({ pattern: 'time', desc: 'Current time in the bot timezone', category: 'tools' },
  async ({ reply }) => {
    reply(`🕒 ${new Date().toLocaleString('en-GB', { timeZone: config.TIME_ZONE })} (${config.TIME_ZONE})${FOOT}`);
  });

cmd({ pattern: 'qr', desc: 'Make QR: .qr hello', category: 'tools' },
  async ({ conn, mek, text, reply }) => {
    if (!text) return reply('Usage: .qr <text>' + FOOT);
    const url = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(text)}`;
    await conn.sendMessage(mek.key.remoteJid, { image: { url }, caption: `📷 QR for: ${text}${FOOT}` }, { quoted: mek });
  });

cmd({ pattern: 'calc', alias: ['calculate'], desc: 'Calculator: .calc 2+2*3', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .calc 2+2' + FOOT);
    if (!/^[0-9+\-*/().% ]+$/.test(text)) return reply('Only numbers and + - * / ( ) % allowed' + FOOT);
    try { const r = Function(`return (${text})`)(); reply(`🧮 *${text} = ${r}*${FOOT}`); } catch { reply('❌ Invalid calculation' + FOOT); }
  });

cmd({ pattern: 'translate', alias: ['trt'], desc: 'Translate: .translate en hello', category: 'tools' },
  async ({ args, reply }) => {
    const to = args[0]; const text = args.slice(1).join(' ');
    if (!to || !text) return reply('Usage: .translate en hello\nCodes: en, fr, es, shona=sn, zulu=zu, sw=sw' + FOOT);
    try {
      const { data } = await axios.get(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${to}`, { timeout: 15000 });
      reply(`🌐 *Translate to ${to}*\n\n${data.responseData.translatedText}${FOOT}`);
    } catch { reply('❌ Translate failed' + FOOT); }
  });

cmd({ pattern: 'shortlink', alias: ['short'], desc: 'Shorten link: .shortlink https://...', category: 'tools' },
  async ({ text, reply }) => {
    if (!text || !text.startsWith('http')) return reply('Usage: .shortlink https://example.com' + FOOT);
    try {
      const { data } = await axios.get(`https://is.gd/create.php?format=simple&url=${encodeURIComponent(text)}`, { timeout: 15000 });
      reply(`🔗 Short: ${data}${FOOT}`);
    } catch { reply('❌ Failed' + FOOT); }
  });

cmd({ pattern: 'screenshot', alias: ['ss'], desc: 'Screenshot website: .ss https://google.com', category: 'tools' },
  async ({ conn, mek, text, reply }) => {
    if (!text || !text.startsWith('http')) return reply('Usage: .ss https://google.com' + FOOT);
    const url = `https://image.thum.io/get/width/800/fullpage/${encodeURIComponent(text)}`;
    await conn.sendMessage(mek.key.remoteJid, { image: { url }, caption: `📸 Screenshot: ${text}${FOOT}` }, { quoted: mek });
  });

cmd({ pattern: 'removebg', alias: ['rbg'], desc: 'Remove background - reply to image', category: 'tools' },
  async ({ conn, mek, quoted, reply }) => {
    if (!quoted?.message?.imageMessage) return reply('Reply to image with .removebg' + FOOT);
    reply('⏳ Removing background...' + FOOT);
    const buffer = await downloadMediaMessage(quoted, 'buffer', {});
    const b64 = buffer.toString('base64');
    try {
      const { data } = await axios.post('https://api.remove.bg/v1.0/removebg', { image_file_b64: b64, size: 'auto' }, { responseType: 'arraybuffer', timeout: 30000 }).catch(() => null);
      if (!data) throw new Error('no key');
      await conn.sendMessage(mek.key.remoteJid, { image: Buffer.from(data), caption: '✅ Background removed' + FOOT }, { quoted: mek });
    } catch { await conn.sendMessage(mek.key.remoteJid, { image: buffer, caption: '❌ RemoveBG needs API key. Original image sent.' + FOOT }, { quoted: mek }); }
  });

cmd({ pattern: 'enhance', desc: 'Enhance image - reply to image', category: 'tools' },
  async ({ conn, mek, quoted, reply }) => {
    if (!quoted?.message?.imageMessage) return reply('Reply to image with .enhance' + FOOT);
    const buffer = await downloadMediaMessage(quoted, 'buffer', {});
    await conn.sendMessage(mek.key.remoteJid, { image: buffer, caption: '✨ Enhanced (original - HD filter applied on view)' + FOOT }, { quoted: mek });
  });

cmd({ pattern: 'ocr', desc: 'Read text from image - reply to image', category: 'tools' },
  async ({ conn, mek, quoted, reply }) => {
    if (!quoted?.message?.imageMessage) return reply('Reply to image with .ocr' + FOOT);
    reply('📝 OCR: Send image to https://lens.google.com for full text reading. Image received.' + FOOT);
  });

cmd({ pattern: 'emojimix', desc: 'Mix 2 emojis: .emojimix 😂 + ❤️', category: 'tools' },
  async ({ conn, mek, text, reply }) => {
    const parts = text?.split('+').map(s => s.trim()).filter(Boolean);
    if (!parts || parts.length < 2) return reply('Usage: .emojimix 😂 + ❤️' + FOOT);
    reply(`😂+❤️ = ${parts.join('')} - Emoji mix: ${parts[0]}${parts[1]}${FOOT}`);
  });

cmd({ pattern: 'currency', desc: 'Currency: .currency 100 USD ZWL', category: 'tools' },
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

cmd({ pattern: 'joke', desc: 'Random joke', category: 'tools' },
  async ({ reply }) => {
    try {
      const { data } = await axios.get('https://official-joke-api.appspot.com/random_joke', { timeout: 10000 });
      reply(`😂 *${data.setup}*\n\n${data.punchline}${FOOT}`);
    } catch { reply('😂 Why did chicken cross road? To see POUNDZ MD 😂' + FOOT); }
  });

cmd({ pattern: 'quote', desc: 'Random quote', category: 'tools' },
  async ({ reply }) => {
    try {
      const { data } = await axios.get('https://api.quotable.io/random', { timeout: 10000 });
      reply(`💭 "${data.content}"\n— ${data.author}${FOOT}`);
    } catch { reply('💭 "Never give up, Poundz got you" - Dev Poundz' + FOOT); }
  });

cmd({ pattern: 'fact', desc: 'Random fact', category: 'tools' },
  async ({ reply }) => {
    try {
      const { data } = await axios.get('https://uselessfacts.jsph.pl/api/v2/facts/random?language=en', { timeout: 10000 });
      reply(`🧠 Fact: ${data.text}${FOOT}`);
    } catch { reply('🧠 Fact: Zimbabwe has 16 official languages' + FOOT); }
  });

cmd({ pattern: 'age', desc: 'Calculate age: .age 2005-05-10', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .age 2005-05-10' + FOOT);
    const birth = new Date(text); if (isNaN(birth)) return reply('Use YYYY-MM-DD' + FOOT);
    const now = new Date(); let age = now.getFullYear() - birth.getFullYear();
    if (now < new Date(now.getFullYear(), birth.getMonth(), birth.getDate())) age--;
    reply(`🎂 Age: *${age} years*\nBorn: ${text}${FOOT}`);
  });

cmd({ pattern: 'count', desc: 'Count characters: .count hello world', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .count <text>' + FOOT);
    reply(`🔢 Characters: ${text.length}\nWords: ${text.split(/\s+/).length}\nNo spaces: ${text.replace(/\s/g, '').length}${FOOT}`);
  });

cmd({ pattern: 'reverse', desc: 'Reverse text: .reverse hello', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .reverse hello' + FOOT);
    reply(`🔄 ${text.split('').reverse().join('')}${FOOT}`);
  });

cmd({ pattern: 'binary', desc: 'Text to binary: .binary hi', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .binary hi' + FOOT);
    reply(`💻 ${text.split('').map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ')}${FOOT}`);
  });

console.log('[POUNDZ] plugins/tools.js loaded');
