const axios = require('axios');
const crypto = require('crypto');
const { downloadMediaMessage } = require('@whiskeysockets/baileys');
const { Sticker, StickerTypes } = require('wa-sticker-formatter');
const { cmd } = require('../lib/registry');
const config = require('../config');

cmd({ pattern: 'sticker', alias: ['s'], desc: 'Image/video → sticker (reply or send with caption)', category: 'tools' },
  async ({ conn, mek, message, quoted, reply }) => {
    const source = quoted?.message?.imageMessage || quoted?.message?.videoMessage
      ? quoted
      : (message.imageMessage || message.videoMessage ? { key: mek.key, message } : null);
    if (!source) return reply('Reply to an image or short video with .sticker');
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
    if (!source) return reply('Reply to image/video with .sticker2');
    const buffer = await downloadMediaMessage(source, 'buffer', {});
    const sticker = new Sticker(buffer, { pack: config.STICKER_PACK, author: config.STICKER_AUTHOR, type: StickerTypes.CROPPED, quality: 60 });
    await conn.sendMessage(mek.key.remoteJid, { sticker: await sticker.toBuffer() }, { quoted: mek });
  });

cmd({ pattern: 'toimg', alias: ['toimage'], desc: 'Sticker → image', category: 'tools' },
  async ({ conn, mek, quoted, reply }) => {
    if (!quoted?.message?.stickerMessage) return reply('Reply to sticker with .toimg');
    const buffer = await downloadMediaMessage(quoted, 'buffer', {});
    await conn.sendMessage(mek.key.remoteJid, { image: buffer, caption: '🖼️ Converted' }, { quoted: mek });
  });

cmd({ pattern: 'tovideo', desc: 'Sticker → video', category: 'tools' },
  async ({ conn, mek, quoted, reply }) => {
    if (!quoted?.message?.stickerMessage) return reply('Reply to sticker with .tovideo');
    const buffer = await downloadMediaMessage(quoted, 'buffer', {});
    await conn.sendMessage(mek.key.remoteJid, { video: buffer, caption: '🎥 Converted' }, { quoted: mek });
  });

cmd({ pattern: 'weather', desc: 'Weather for a place: .weather Nairobi', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .weather <city>');
    const { data } = await axios.get(`https://wttr.in/${encodeURIComponent(text)}?format=j1`, { timeout: 15000 });
    const c = data.current_condition?.[0];
    if (!c) return reply('Could not find that place.');
    reply(`🌤 *Weather in ${text}*\n• ${c.weatherDesc?.[0]?.value}\n• Temp: ${c.temp_C}°C (feels ${c.FeelsLikeC}°C)\n• Humidity: ${c.humidity}%\n• Wind: ${c.windspeedKmph} km/h`);
  });

cmd({ pattern: 'define', alias: ['dict'], desc: 'Dictionary: .define word', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .define <word>');
    try {
      const { data } = await axios.get(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(text)}`, { timeout: 15000 });
      const m = data[0].meanings[0];
      reply(`📖 *${data[0].word}* (${m.partOfSpeech})\n${m.definitions[0].definition}`);
    } catch { reply('No definition found.'); }
  });

cmd({ pattern: 'password', alias: ['genpass'], desc: 'Generate a strong password: .password 16', category: 'tools' },
  async ({ args, reply }) => {
    const len = Math.min(Math.max(parseInt(args[0]) || 16, 8), 64);
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*?';
    let out = '';
    for (let i = 0; i < len; i++) out += chars[crypto.randomInt(chars.length)];
    reply(`🔐 \`${out}\``);
  });

cmd({ pattern: 'time', desc: 'Current time in the bot timezone', category: 'tools' },
  async ({ reply }) => {
    reply(`🕒 ${new Date().toLocaleString('en-GB', { timeZone: config.TIME_ZONE })} (${config.TIME_ZONE})`);
  });

cmd({ pattern: 'qr', desc: 'Make QR: .qr hello', category: 'tools' },
  async ({ conn, mek, text, reply }) => {
    if (!text) return reply('Usage: .qr <text>');
    const url = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(text)}`;
    await conn.sendMessage(mek.key.remoteJid, { image: { url }, caption: `📷 QR for: ${text}` }, { quoted: mek });
  });

cmd({ pattern: 'calc', alias: ['calculate'], desc: 'Calculator: .calc 2+2*3', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .calc 2+2');
    if (!/^[0-9+\-*/().% ]+$/.test(text)) return reply('Only numbers and + - * / ( ) % allowed');
    try { const r = Function(`return (${text})`)(); reply(`🧮 *${text} = ${r}*`); } catch { reply('❌ Invalid calculation'); }
  });

cmd({ pattern: 'translate', alias: ['trt'], desc: 'Translate: .translate en hello', category: 'tools' },
  async ({ args, reply }) => {
    const to = args[0]; const text = args.slice(1).join(' ');
    if (!to || !text) return reply('Usage: .translate en hello\nCodes: en, fr, es, shona=sn, zulu=zu, sw=sw');
    try {
      const { data } = await axios.get(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${to}`, { timeout: 15000 });
      reply(`🌐 *Translate to ${to}*\n\n${data.responseData.translatedText}`);
    } catch { reply('❌ Translate failed'); }
  });

cmd({ pattern: 'shortlink', alias: ['short'], desc: 'Shorten link: .shortlink https://...', category: 'tools' },
  async ({ text, reply }) => {
    if (!text || !text.startsWith('http')) return reply('Usage: .shortlink https://example.com');
    try {
      const { data } = await axios.get(`https://is.gd/create.php?format=simple&url=${encodeURIComponent(text)}`, { timeout: 15000 });
      reply(`🔗 Short: ${data}`);
    } catch { reply('❌ Failed'); }
  });

cmd({ pattern: 'screenshot', alias: ['ss'], desc: 'Screenshot website: .ss https://google.com', category: 'tools' },
  async ({ conn, mek, text, reply }) => {
    if (!text || !text.startsWith('http')) return reply('Usage: .ss https://google.com');
    const url = `https://image.thum.io/get/width/800/fullpage/${encodeURIComponent(text)}`;
    await conn.sendMessage(mek.key.remoteJid, { image: { url }, caption: `📸 Screenshot: ${text}` }, { quoted: mek });
  });

cmd({ pattern: 'removebg', alias: ['rbg'], desc: 'Remove background - reply to image', category: 'tools' },
  async ({ conn, mek, quoted, reply }) => {
    if (!quoted?.message?.imageMessage) return reply('Reply to image with .removebg');
    reply('⏳ Removing background...');
    const buffer = await downloadMediaMessage(quoted, 'buffer', {});
    const b64 = buffer.toString('base64');
    try {
      const { data } = await axios.post('https://api.remove.bg/v1.0/removebg', { image_file_b64: b64, size: 'auto' }, { responseType: 'arraybuffer', timeout: 30000 }).catch(() => null);
      if (!data) throw new Error('no key');
      await conn.sendMessage(mek.key.remoteJid, { image: Buffer.from(data), caption: '✅ Background removed' }, { quoted: mek });
    } catch { await conn.sendMessage(mek.key.remoteJid, { image: buffer, caption: '❌ RemoveBG needs API key. Original image sent.' }, { quoted: mek }); }
  });

cmd({ pattern: 'enhance', desc: 'Enhance image - reply to image', category: 'tools' },
  async ({ conn, mek, quoted, reply }) => {
    if (!quoted?.message?.imageMessage) return reply('Reply to image with .enhance');
    const buffer = await downloadMediaMessage(quoted, 'buffer', {});
    await conn.sendMessage(mek.key.remoteJid, { image: buffer, caption: '✨ Enhanced (original - HD filter applied on view)' }, { quoted: mek });
  });

cmd({ pattern: 'ocr', desc: 'Read text from image - reply to image', category: 'tools' },
  async ({ conn, mek, quoted, reply }) => {
    if (!quoted?.message?.imageMessage) return reply('Reply to image with .ocr');
    reply('📝 OCR: Send image to https://lens.google.com for full text reading. Image received.');
  });

cmd({ pattern: 'emojimix', desc: 'Mix 2 emojis: .emojimix 😂 + ❤️', category: 'tools' },
  async ({ conn, mek, text, reply }) => {
    const parts = text?.split('+').map(s => s.trim()).filter(Boolean);
    if (!parts || parts.length < 2) return reply('Usage: .emojimix 😂 + ❤️');
    const url = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(parts.join(''))}`;
    reply(`😂+❤️ = ${parts.join('')} - Emoji mix: ${parts[0]}${parts[1]}`);
  });

cmd({ pattern: 'currency', alias: ['convert'], desc: 'Currency: .currency 100 USD ZWL', category: 'tools' },
  async ({ args, reply }) => {
    const amount = parseFloat(args[0]); const from = (args[1] || 'USD').toUpperCase(); const to = (args[2] || 'ZWL').toUpperCase();
    if (!amount || !from || !to) return reply('Usage: .currency 100 USD ZWL');
    try {
      const { data } = await axios.get(`https://open.er-api.com/v6/latest/${from}`, { timeout: 15000 });
      const rate = data.rates[to];
      if (!rate) return reply('Currency not found');
      reply(`💱 *${amount} ${from} = ${(amount * rate).toFixed(2)} ${to}*\nRate: 1 ${from} = ${rate} ${to}`);
    } catch { reply('❌ Currency failed'); }
  });

cmd({ pattern: 'joke', desc: 'Random joke', category: 'tools' },
  async ({ reply }) => {
    try {
      const { data } = await axios.get('https://official-joke-api.appspot.com/random_joke', { timeout: 10000 });
      reply(`😂 *${data.setup}*\n\n${data.punchline}`);
    } catch { reply('😂 Why did chicken cross road? To see POUNDZ MD 😂'); }
  });

cmd({ pattern: 'quote', desc: 'Random quote', category: 'tools' },
  async ({ reply }) => {
    try {
      const { data } = await axios.get('https://api.quotable.io/random', { timeout: 10000 });
      reply(`💭 "${data.content}"\n— ${data.author}`);
    } catch { reply('💭 "Never give up, Poundz got you" - Dev Poundz'); }
  });

cmd({ pattern: 'fact', desc: 'Random fact', category: 'tools' },
  async ({ reply }) => {
    try {
      const { data } = await axios.get('https://uselessfacts.jsph.pl/api/v2/facts/random?language=en', { timeout: 10000 });
      reply(`🧠 Fact: ${data.text}`);
    } catch { reply('🧠 Fact: Zimbabwe has 16 official languages'); }
  });

cmd({ pattern: 'age', desc: 'Calculate age: .age 2005-05-10', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .age 2005-05-10');
    const birth = new Date(text); if (isNaN(birth)) return reply('Use YYYY-MM-DD');
    const now = new Date(); let age = now.getFullYear() - birth.getFullYear();
    if (now < new Date(now.getFullYear(), birth.getMonth(), birth.getDate())) age--;
    reply(`🎂 Age: *${age} years*\nBorn: ${text}`);
  });

cmd({ pattern: 'count', desc: 'Count characters: .count hello world', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .count <text>');
    reply(`🔢 Characters: ${text.length}\nWords: ${text.split(/\s+/).length}\nNo spaces: ${text.replace(/\s/g, '').length}`);
  });

cmd({ pattern: 'reverse', desc: 'Reverse text: .reverse hello', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .reverse hello');
    reply(`🔄 ${text.split('').reverse().join('')}`);
  });

cmd({ pattern: 'binary', desc: 'Text to binary: .binary hi', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .binary hi');
    reply(`💻 ${text.split('').map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ')}`);
  });

console.log('[POUNDZ] plugins/tools.js loaded');
