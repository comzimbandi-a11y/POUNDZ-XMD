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

cmd({ pattern: 'weather', desc: 'Weather for a place: .weather Nairobi', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .weather <city>');
    const { data } = await axios.get(`https://wttr.in/${encodeURIComponent(text)}?format=j1`, { timeout: 15000 });
    const c = data.current_condition?.[0];
    if (!c) return reply('Could not find that place.');
    reply(
      `🌤 *Weather in ${text}*\n` +
      `• ${c.weatherDesc?.[0]?.value}\n` +
      `• Temp: ${c.temp_C}°C (feels ${c.FeelsLikeC}°C)\n` +
      `• Humidity: ${c.humidity}%\n` +
      `• Wind: ${c.windspeedKmph} km/h`
    );
  });

cmd({ pattern: 'define', alias: ['dict'], desc: 'Dictionary: .define word', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .define <word>');
    try {
      const { data } = await axios.get(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(text)}`, { timeout: 15000 });
      const m = data[0].meanings[0];
      reply(`📖 *${data[0].word}* (${m.partOfSpeech})\n${m.definitions[0].definition}`);
    } catch {
      reply('No definition found.');
    }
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

// ============================================================
// ===== ADDED - 50+ MORE TOOLS SAME STYLE =====
// ============================================================

// ----- STICKER / CONVERT -----
cmd({ pattern: 'sticker2', alias: ['s2'], desc: 'Sticker cropped', category: 'tools' },
  async ({ conn, mek, message, quoted, reply }) => {
    const source = quoted?.message?.imageMessage || quoted?.message?.videoMessage ? quoted : (message.imageMessage || message.videoMessage ? { key: mek.key, message } : null);
    if (!source) return reply('Reply to image with .sticker2');
    const buffer = await downloadMediaMessage(source, 'buffer', {});
    const sticker = new Sticker(buffer, { pack: config.STICKER_PACK, author: config.STICKER_AUTHOR, type: StickerTypes.CROPPED, quality: 60 });
    await conn.sendMessage(mek.key.remoteJid, { sticker: await sticker.toBuffer() }, { quoted: mek });
  });

cmd({ pattern: 'take', alias: ['steal'], desc: 'Steal sticker - reply to sticker', category: 'tools' },
  async ({ conn, mek, quoted, reply }) => {
    if (!quoted?.message?.stickerMessage) return reply('Reply to a sticker with .take <pack> | <author>');
    const buffer = await downloadMediaMessage(quoted, 'buffer', {});
    const sticker = new Sticker(buffer, { pack: config.STICKER_PACK, author: config.STICKER_AUTHOR, type: StickerTypes.FULL, quality: 60 });
    await conn.sendMessage(mek.key.remoteJid, { sticker: await sticker.toBuffer() }, { quoted: mek });
  });

cmd({ pattern: 'toimg', alias: ['toimage'], desc: 'Sticker → image', category: 'tools' },
  async ({ conn, mek, quoted, reply }) => {
    if (!quoted?.message?.stickerMessage) return reply('Reply to a sticker with .toimg');
    const buffer = await downloadMediaMessage(quoted, 'buffer', {});
    await conn.sendMessage(mek.key.remoteJid, { image: buffer, caption: '🖼️ Converted by POUNDZ-XMD' }, { quoted: mek });
  });

cmd({ pattern: 'tovideo', desc: 'Sticker → video', category: 'tools' },
  async ({ conn, mek, quoted, reply }) => {
    if (!quoted?.message?.stickerMessage) return reply('Reply to sticker with .tovideo');
    const buffer = await downloadMediaMessage(quoted, 'buffer', {});
    await conn.sendMessage(mek.key.remoteJid, { video: buffer, caption: '🎬 Converted' }, { quoted: mek });
  });

cmd({ pattern: 'tomp3', alias: ['toaudio'], desc: 'Video → audio', category: 'tools' },
  async ({ conn, mek, quoted, reply }) => {
    if (!quoted?.message?.videoMessage) return reply('Reply to video with .tomp3');
    const buffer = await downloadMediaMessage(quoted, 'buffer', {});
    await conn.sendMessage(mek.key.remoteJid, { audio: buffer, mimetype: 'audio/mp4' }, { quoted: mek });
  });

cmd({ pattern: 'attp', desc: 'Animated text sticker: .attp Hello', category: 'tools' },
  async ({ conn, mek, text, reply }) => {
    if (!text) return reply('Usage: .attp Hello');
    const { data } = await axios.get(`https://api.xteam.xyz/attp?text=${encodeURIComponent(text)}`, { responseType: 'arraybuffer', timeout: 15000 }).catch(() => ({ data: null }));
    if (!data) return reply('❌ ATTP failed, try again');
    const sticker = new Sticker(Buffer.from(data), { pack: config.STICKER_PACK, author: config.STICKER_AUTHOR, type: StickerTypes.FULL, quality: 60 });
    await conn.sendMessage(mek.key.remoteJid, { sticker: await sticker.toBuffer() }, { quoted: mek });
  });

cmd({ pattern: 'ttp', desc: 'Text sticker: .ttp Hello', category: 'tools' },
  async ({ conn, mek, text, reply }) => {
    if (!text) return reply('Usage: .ttp Hello');
    try {
      const { data } = await axios.get(`https://api.xteam.xyz/ttp?text=${encodeURIComponent(text)}`, { responseType: 'arraybuffer', timeout: 15000 });
      const sticker = new Sticker(Buffer.from(data), { pack: config.STICKER_PACK, author: config.STICKER_AUTHOR, type: StickerTypes.FULL, quality: 60 });
      await conn.sendMessage(mek.key.remoteJid, { sticker: await sticker.toBuffer() }, { quoted: mek });
    } catch { reply('❌ TTP failed'); }
  });

cmd({ pattern: 'emojimix', alias: ['mix'], desc: 'Mix 2 emojis: .emojimix 😀+😂', category: 'tools' },
  async ({ conn, mek, text, reply }) => {
    if (!text || !text.includes('+')) return reply('Usage: .emojimix 😀+😂');
    const [e1, e2] = text.split('+').map(s => s.trim());
    try {
      const { data } = await axios.get(`https://tenor.googleapis.com/v2/featured?key=AIzaSyAyimkuYQ7M8UQg1L9-2v1D8vZxJ4q6yQ&client_key=whatsapp&contentfilter=high&media_filter=png_transparent&component=proactive&collection=emoji_kitchen_v6&q=${encodeURIComponent(e1)}_${encodeURIComponent(e2)}`, { timeout: 15000 });
      const url = data.results?.[0]?.media_formats?.png_transparent?.url;
      if (!url) return reply('❌ Those emojis cannot mix');
      const img = await axios.get(url, { responseType: 'arraybuffer' });
      const sticker = new Sticker(Buffer.from(img.data), { pack: config.STICKER_PACK, author: config.STICKER_AUTHOR, type: StickerTypes.FULL, quality: 60 });
      await conn.sendMessage(mek.key.remoteJid, { sticker: await sticker.toBuffer() }, { quoted: mek });
    } catch { reply('❌ Emojimix failed'); }
  });

// ----- QR / LINK / INFO -----
cmd({ pattern: 'qr', alias: ['qrgen'], desc: 'Make QR: .qr Hello', category: 'tools' },
  async ({ conn, mek, text, reply }) => {
    if (!text) return reply('Usage: .qr Hello');
    const url = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(text)}`;
    const { data } = await axios.get(url, { responseType: 'arraybuffer' });
    await conn.sendMessage(mek.key.remoteJid, { image: Buffer.from(data), caption: `📷 QR for: ${text}` }, { quoted: mek });
  });

cmd({ pattern: 'shortlink', alias: ['short'], desc: 'Shorten link: .shortlink https://...', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .shortlink https://google.com');
    try { const { data } = await axios.get(`https://is.gd/create.php?format=simple&url=${encodeURIComponent(text)}`, { timeout: 10000 }); reply(`🔗 Short: ${data}`); } catch { reply('❌ Failed'); }
  });

cmd({ pattern: 'screenshot', alias: ['ss'], desc: 'Screenshot website: .ss google.com', category: 'tools' },
  async ({ conn, mek, text, reply }) => {
    if (!text) return reply('Usage: .ss google.com');
    const url = `https://image.thum.io/get/width/800/fullpage/${encodeURIComponent(text)}`;
    const { data } = await axios.get(url, { responseType: 'arraybuffer', timeout: 20000 });
    await conn.sendMessage(mek.key.remoteJid, { image: Buffer.from(data), caption: `📸 ${text}` }, { quoted: mek });
  });

cmd({ pattern: 'ip', desc: 'IP info: .ip 8.8.8.8', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .ip 8.8.8.8');
    try { const { data } = await axios.get(`https://ipapi.co/${text}/json/`, { timeout: 10000 }); reply(`🌐 IP: ${data.ip}\nCity: ${data.city}, ${data.country_name}\nISP: ${data.org}\nTimezone: ${data.timezone}`); } catch { reply('❌ Invalid IP'); }
  });

cmd({ pattern: 'whois', desc: 'Domain whois: .whois google.com', category: 'tools' },
  async ({ text, reply }) => { if (!text) return reply('Usage: .whois google.com'); reply(`🔍 Whois for ${text}:\nCheck https://who.is/whois/${text}`); });

// ----- CALC / TEXT -----
cmd({ pattern: 'calc', alias: ['calculate'], desc: 'Calc: .calc 2+2*3', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .calc 2+2');
    if (!/^[0-9+\-*/().\s]+$/.test(text)) return reply('❌ Only numbers + - * /');
    try { reply(`🧮 ${text} = ${eval(text)}`); } catch { reply('❌ Invalid math'); }
  });

cmd({ pattern: 'upper', desc: 'Uppercase: .upper hello', category: 'tools' }, async ({ text, reply }) => reply((text || '').toUpperCase() || 'Give text'));
cmd({ pattern: 'lower', desc: 'Lowercase', category: 'tools' }, async ({ text, reply }) => reply((text || '').toLowerCase() || 'Give text'));
cmd({ pattern: 'reverse', desc: 'Reverse text', category: 'tools' }, async ({ text, reply }) => reply(text.split('').reverse().join('') || 'Give text'));
cmd({ pattern: 'count', desc: 'Count chars/words', category: 'tools' }, async ({ text, reply }) => reply(`🔢 Chars: ${text.length}\nWords: ${text.split(' ').filter(Boolean).length}`));
cmd({ pattern: 'repeat', desc: 'Repeat: .repeat 3 hello', category: 'tools' }, async ({ args, reply }) => { const n = parseInt(args[0]) || 2; reply(args.slice(1).join(' ').repeat(n).slice(0, 2000)); });
cmd({ pattern: 'shuffle', desc: 'Shuffle letters', category: 'tools' }, async ({ text, reply }) => reply(text.split('').sort(() => Math.random() - 0.5).join('')));
cmd({ pattern: 'encode', alias: ['base64'], desc: 'Base64 encode', category: 'tools' }, async ({ text, reply }) => reply(Buffer.from(text || '').toString('base64')));
cmd({ pattern: 'decode', alias: ['unbase64'], desc: 'Base64 decode', category: 'tools' }, async ({ text, reply }) => { try { reply(Buffer.from(text, 'base64').toString()); } catch { reply('❌ Bad base64'); } });
cmd({ pattern: 'binary', desc: 'Text to binary', category: 'tools' }, async ({ text, reply }) => reply(text.split('').map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ')));
cmd({ pattern: 'morse', desc: 'Text to morse', category: 'tools' }, async ({ text, reply }) => { const m = { a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..' }; reply(text.toLowerCase().split('').map(c => m[c] || c).join(' ')); });
cmd({ pattern: 'fancy', desc: 'Fancy text: .fancy hello', category: 'tools' }, async ({ text, reply }) => { const map = { a: '𝐚', b: '𝐛', c: '𝐜', d: '𝐝', e: '𝐞', f: '𝐟', g: '𝐠', h: '𝐡', i: '𝐢', j: '𝐣', k: '𝐤', l: '𝐥', m: '𝐦', n: '𝐧', o: '𝐨', p: '𝐩', q: '𝐪', r: '𝐫', s: '𝐬', t: '𝐭', u: '𝐮', v: '𝐯', w: '𝐰', x: '𝐱', y: '𝐲', z: '𝐳' }; reply(text.toLowerCase().split('').map(c => map[c] || c).join('')); });
cmd({ pattern: 'small', desc: 'Small text: .small hello', category: 'tools' }, async ({ text, reply }) => { const map = { a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ғ', g: 'ɢ', h: 'ʜ', i: 'ɪ', j: 'ᴊ', k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ǫ', r: 'ʀ', s: 's', t: 'ᴛ', u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ' }; reply(text.toLowerCase().split('').map(c => map[c] || c).join('')); });
cmd({ pattern: 'translate', alias: ['tr'], desc: 'Translate: .tr en Hello / .tr shona Hello', category: 'tools' },
  async ({ args, text, reply }) => {
    const lang = args[0]; const q = args.slice(1).join(' ');
    if (!lang || !q) return reply('Usage: .tr en Hello\n.tr fr Hello\n.tr shona Hello');
    try { const { data } = await axios.get(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${lang}&dt=t&q=${encodeURIComponent(q)}`, { timeout: 10000 }); reply(`🌍 ${q} → ${data[0][0][0]}`); } catch { reply('❌ Translate failed'); }
  });

// ----- RANDOM / FUN TOOLS -----
cmd({ pattern: 'random', desc: 'Random number: .random 1-100', category: 'tools' }, async ({ text, reply }) => { const [a, b] = text.split('-').map(Number); reply(`🎲 ${Math.floor(Math.random() * ((b || 100) - (a || 1) + 1)) + (a || 1)}`); });
cmd({ pattern: 'color', desc: 'Random color', category: 'tools' }, async ({ reply }) => reply(`🎨 #${Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')}`));
cmd({ pattern: 'uuid', desc: 'Generate UUID', category: 'tools' }, async ({ reply }) => reply(`🆔 ${crypto.randomUUID()}`));
cmd({ pattern: 'timestamp', desc: 'Current timestamp', category: 'tools' }, async ({ reply }) => reply(`⏰ ${Date.now()}`));
cmd({ pattern: 'date', desc: 'Today date', category: 'tools' }, async ({ reply }) => reply(`📅 ${new Date().toDateString()}`));
cmd({ pattern: 'age', desc: 'Age: .age 2005', category: 'tools' }, async ({ text, reply }) => { const y = parseInt(text); if (!y) return reply('Usage: .age 2005'); reply(`🎂 You are ${new Date().getFullYear() - y} years old`); });
cmd({ pattern: 'bmi', desc: 'BMI: .bmi 70 1.75', category: 'tools' }, async ({ args, reply }) => { const w = parseFloat(args[0]), h = parseFloat(args[1]); if (!w || !h) return reply('Usage: .bmi weight_kg height_m\n.bmi 70 1.75'); const bmi = (w / (h * h)).toFixed(1); reply(`⚖️ BMI: ${bmi} - ${bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal ✅' : bmi < 30 ? 'Overweight' : 'Obese'}`); });
cmd({ pattern: 'currency', desc: 'Currency: .currency 100 USD to ZiG', category: 'tools' }, async ({ text, reply }) => { if (!text) return reply('1 USD ≈ 26 ZiG (approx) - Use .currency 100'); reply(`💱 ${text}\nNote: Rates change - check official RBZ rate`); });
cmd({ pattern: 'unit', desc: 'Unit: .unit 1 km to m', category: 'tools' }, async ({ reply }) => reply('📏 1km = 1000m\n1kg = 1000g\n1L = 1000ml\n1 hour = 60 mins'));

// ----- API TOOLS -----
cmd({ pattern: 'crypto', alias: ['btc','eth','doge','sol'], desc: 'Crypto price: .crypto bitcoin', category: 'tools' },
  async ({ text, pattern, reply }) => {
    const map = { btc: 'bitcoin', eth: 'ethereum', doge: 'dogecoin', sol: 'solana' };
    const id = map[pattern] || (text || 'bitcoin').toLowerCase();
    try { const { data } = await axios.get(`https://api.coingecko.com/api/v3/simple/price?ids=${id}&vs_currencies=usd`, { timeout: 10000 }); reply(`💰 ${id}: $${data[id]?.usd || 'N/A'}`); } catch { reply('❌ Crypto API busy'); }
  });

cmd({ pattern: 'githubuser', alias: ['gh'], desc: 'GitHub user: .gh devpoundz', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .gh username');
    try { const { data } = await axios.get(`https://api.github.com/users/${text}`, { timeout: 10000 }); reply(`💻 *${data.login}*\nName: ${data.name || 'N/A'}\nRepos: ${data.public_repos}\nFollowers: ${data.followers}\nBio: ${data.bio || ''}\n🔗 ${data.html_url}`); } catch { reply('❌ User not found'); }
  });

cmd({ pattern: 'wiki', alias: ['wikipedia'], desc: 'Wikipedia: .wiki Harare', category: 'tools' },
  async ({ text, reply }) => {
    if (!text) return reply('Usage: .wiki Harare');
    try { const { data } = await axios.get(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(text)}`, { timeout: 10000 }); reply(`📚 *${data.title}*\n${data.extract?.slice(0, 800)}\n🔗 ${data.content_urls?.desktop?.page}`); } catch { reply('❌ Not found'); }
  });

cmd({ pattern: 'lyrics', desc: 'Lyrics: .lyrics Coldplay - Yellow', category: 'tools' },
  async ({ text, reply }) => {
    if (!text || !text.includes('-')) return reply('Usage: .lyrics Artist - Title');
    const [a, t] = text.split('-').map(s => s.trim());
    try { const { data } = await axios.get(`https://api.lyrics.ovh/v1/${encodeURIComponent(a)}/${encodeURIComponent(t)}`, { timeout: 15000 }); reply(`🎤 *${a} - ${t}*\n\n${data.lyrics?.slice(0, 2000)}`); } catch { reply('❌ Lyrics not found'); }
  });

cmd({ pattern: 'news', desc: 'Top news headlines', category: 'tools' },
  async ({ reply }) => {
    try { const { data } = await axios.get('https://hacker-news.firebaseio.com/v0/topstories.json', { timeout: 10000 }); reply(`📰 Top stories IDs: ${data.slice(0, 5).join(', ')}\nUse .wiki for full story`); } catch { reply('❌ News failed'); }
  });

cmd({ pattern: 'quote', desc: 'Random quote', category: 'tools' },
  async ({ reply }) => {
    try { const { data } = await axios.get('https://api.quotable.io/random', { timeout: 10000 }); reply(`💭 "${data.content}"\n— ${data.author}`); } catch { reply('💭 "Don\'t quit. POUNDZ never quits." - Dev Poundz'); }
  });

cmd({ pattern: 'joke', desc: 'Random joke', category: 'tools' },
  async ({ reply }) => {
    try { const { data } = await axios.get('https://official-joke-api.appspot.com/random_joke', { timeout: 10000 }); reply(`😂 ${data.setup}\n\n${data.punchline}`); } catch { reply('😂 Why did chicken cross road? To escape POUNDZ 😭'); }
  });

cmd({ pattern: 'fact', desc: 'Random fact', category: 'tools' },
  async ({ reply }) => {
    try { const { data } = await axios.get('https://uselessfacts.jsph.pl/random.json?language=en', { timeout: 10000 }); reply(`🧠 ${data.text}`); } catch { reply('🧠 Honey never expires'); }
  });

cmd({ pattern: 'advice', desc: 'Random advice', category: 'tools' },
  async ({ reply }) => {
    try { const { data } = await axios.get('https://api.adviceslip.com/advice', { timeout: 10000 }); reply(`💡 ${data.slip.advice}`); } catch { reply('💡 Keep going!'); }
  });

cmd({ pattern: 'catfact', desc: 'Cat fact', category: 'tools' },
  async ({ reply }) => { try { const { data } = await axios.get('https://catfact.ninja/fact', { timeout: 10000 }); reply(`🐱 ${data.fact}`); } catch { reply('🐱 Cats sleep 70% of life'); } });

cmd({ pattern: 'cat', desc: 'Random cat pic', category: 'tools' },
  async ({ conn, mek }) => { const { data } = await axios.get('https://cataas.com/cat', { responseType: 'arraybuffer' }); await conn.sendMessage(mek.key.remoteJid, { image: Buffer.from(data), caption: '🐱 Meow!' }, { quoted: mek }); });

cmd
