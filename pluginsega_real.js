const registry = require('../lib/registry');
const FOOT = `\n\n> *🦋 POUNDZ-MD 🦋*`;
const reply = (ctx, t) => ctx.reply(t + FOOT);

// ---------- REAL TOOLS ----------
registry.command({ pattern: 'qr', category: 'tools', desc: 'Make QR' }, async (ctx) => {
  const text = ctx.text || ctx.args.join(' ');
  if (!text) return reply(ctx, '❌ Usage: .qr hello');
  const url = `https://api.qrserver.com/v1/create-qr-code/?size=512x512&data=${encodeURIComponent(text)}`;
  await ctx.conn.sendMessage(ctx.from, { image: { url }, caption: `✅ QR for: ${text}` + FOOT }, { quoted: ctx.mek });
});
registry.command({ pattern: 'shorturl', category: 'tools', desc: 'Shorten link', alias: ['tinyurl'] }, async (ctx) => {
  const link = ctx.args[0];
  if (!link || !link.startsWith('http')) return reply(ctx, '❌ Usage: .shorturl https://google.com');
  const r = await fetch(`https://is.gd/create.php?format=simple&url=${encodeURIComponent(link)}`);
  const short = await r.text();
  reply(ctx, `🔗 *SHORT LINK*\n\nOriginal: ${link}\nShort: ${short}`);
});
registry.command({ pattern: 'translate', category: 'tools', desc: 'Translate', alias: ['tr'] }, async (ctx) => {
  const [lang, ...rest] = ctx.args;
  const text = rest.join(' ');
  if (!lang || !text) return reply(ctx, '❌ Usage: .translate fr hello how are you');
  const r = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${lang}&dt=t&q=${encodeURIComponent(text)}`);
  const j = await r.json();
  reply(ctx, `🌍 *TRANSLATE (${lang})*\n\n${j[0].map(x=>x[0]).join('')}`);
});
registry.command({ pattern: 'calc', category: 'tools', desc: 'Calculator' }, async (ctx) => {
  const expr = ctx.text;
  if (!expr) return reply(ctx, '❌ Usage: .calc 5+5*2');
  if (!/^[0-9+\-*/().% ]+$/.test(expr)) return reply(ctx, '❌ Only numbers + - * / ( ) allowed');
  try { reply(ctx, `🧮 *CALC*\n\n${expr} = ${Function('return ('+expr+')')()}`); } catch { reply(ctx, '❌ Invalid maths'); }
});
registry.command({ pattern: 'password', category: 'tools', desc: 'Gen password', alias: ['passgen'] }, async (ctx) => {
  const len = Math.min(32, Math.max(6, parseInt(ctx.args[0]) || 12));
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%&*';
  let p = ''; for (let i=0;i<len;i++) p += chars[Math.floor(Math.random()*chars.length)];
  reply(ctx, `🔐 *PASSWORD (${len})*\n\n${p}\n\nDon't share it`);
});
registry.command({ pattern: 'base64', category: 'tools', desc: 'Encode base64' }, async (ctx) => {
  if (!ctx.text) return reply(ctx, '❌ Usage: .base64 hello');
  reply(ctx, `🔢 *BASE64*\n\n${Buffer.from(ctx.text).toString('base64')}`);
});
registry.command({ pattern: 'unbase64', category: 'tools', desc: 'Decode base64' }, async (ctx) => {
  if (!ctx.text) return reply(ctx, '❌ Usage: .unbase64 aGVsbG8=');
  try { reply(ctx, `🔢 *DECODED*\n\n${Buffer.from(ctx.text,'base64').toString()}`); } catch { reply(ctx, '❌ Invalid base64'); }
});
registry.command({ pattern: 'binary', category: 'tools', desc: 'Text to binary' }, async (ctx) => {
  if (!ctx.text) return reply(ctx, '❌ Usage: .binary hello');
  reply(ctx, `💻 *BINARY*\n\n${ctx.text.split('').map(c=>c.charCodeAt(0).toString(2).padStart(8,'0')).join(' ')}`);
});
registry.command({ pattern: 'morse', category: 'tools', desc: 'Text to morse' }, async (ctx) => {
  const map = {a:'.-',b:'-...',c:'-.-.',d:'-..',e:'.',f:'..-.',g:'--.',h:'....',i:'..',j:'.---',k:'-.-',l:'.-..',m:'--',n:'-.',o:'---',p:'.--.',q:'--.-',r:'.-.',s:'...',t:'-',u:'..-',v:'...-',w:'.--',x:'-..-',y:'-.--',z:'--..',1:'.----',2:'..---',3:'...--',4:'....-',5:'.....',6:'-....',7:'--...',8:'---..',9:'----.',0:'-----',' ':'/'};
  if (!ctx.text) return reply(ctx, '❌ Usage: .morse hello');
  reply(ctx, `📡 *MORSE*\n\n${ctx.text.toLowerCase().split('').map(c=>map[c]||'').join(' ')}`);
});
registry.command({ pattern: 'reverse', category: 'tools', desc: 'Reverse text' }, async (ctx) => {
  if (!ctx.text) return reply(ctx, '❌ Usage: .reverse hello');
  reply(ctx, `🔁 *REVERSED*\n\n${ctx.text.split('').reverse().join('')}`);
});
registry.command({ pattern: 'wordcount', category: 'tools', desc: 'Count words' }, async (ctx) => {
  if (!ctx.text) return reply(ctx, '❌ Usage: .wordcount hello world');
  const words = ctx.text.trim().split(/\s+/);
  reply(ctx, `📝 *COUNT*\n\nWords: ${words.length}\nChars: ${ctx.text.length}\nChars no space: ${ctx.text.replace(/\s/g,'').length}`);
});
registry.command({ pattern: 'tts', category: 'tools', desc: 'Text to speech' }, async (ctx) => {
  const text = ctx.text;
  if (!text) return reply(ctx, '❌ Usage: .tts hello how are you');
  const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=en&client=tw-ob&q=${encodeURIComponent(text.slice(0,200))}`;
  await ctx.conn.sendMessage(ctx.from, { audio: { url }, mimetype: 'audio/mpeg', ptt: true }, { quoted: ctx.mek });
});
// ---------- REAL FUN / API ----------
registry.command({ pattern: 'joke', category: 'fun', desc: 'Real joke' }, async (ctx) => {
  const r = await fetch('https://official-joke-api.appspot.com/random_joke'); const j = await r.json();
  reply(ctx, `😂 *JOKE*\n\n${j.setup}\n\n${j.punchline}`);
});
registry.command({ pattern: 'fact', category: 'fun', desc: 'Real fact' }, async (ctx) => {
  const r = await fetch('https://uselessfacts.jsph.pl/api/v2/facts/random?language=en'); const j = await r.json();
  reply(ctx, `🧠 *FACT*\n\n${j.text}`);
});
registry.command({ pattern: 'quote', category: 'fun', desc: 'Real quote' }, async (ctx) => {
  const r = await fetch('https://api.quotable.io/random'); const j = await r.json();
  reply(ctx, `💬 *QUOTE*\n\n"${j.content}"\n— ${j.author}`);
});
registry.command({ pattern: 'advice', category: 'fun', desc: 'Real advice' }, async (ctx) => {
  const r = await fetch('https://api.adviceslip.com/advice'); const j = await r.json();
  reply(ctx, `💡 *ADVICE*\n\n${j.slip.advice}`);
});
registry.command({ pattern: 'cat', category: 'fun', desc: 'Real cat pic' }, async (ctx) => {
  const r = await fetch('https://api.thecatapi.com/v1/images/search'); const j = await r.json();
  await ctx.conn.sendMessage(ctx.from, { image: { url: j[0].url }, caption: '🐱 *CAT*' + FOOT }, { quoted: ctx.mek });
});
registry.command({ pattern: 'dog', category: 'fun', desc: 'Real dog pic' }, async (ctx) => {
  const r = await fetch('https://dog.ceo/api/breeds/image/random'); const j = await r.json();
  await ctx.conn.sendMessage(ctx.from, { image: { url: j.message }, caption: '🐶 *DOG*' + FOOT }, { quoted: ctx.mek });
});
registry.command({ pattern: 'meme', category: 'fun', desc: 'Real meme' }, async (ctx) => {
  const r = await fetch('https://meme-api.com/gimme'); const j = await r.json();
  await ctx.conn.sendMessage(ctx.from, { image: { url: j.url }, caption: `😂 *${j.title}*` + FOOT }, { quoted: ctx.mek });
});
registry.command({ pattern: 'define', category: 'tools', desc: 'Real dictionary' }, async (ctx) => {
  const w = ctx.args[0]; if (!w) return reply(ctx, '❌ Usage: .define hello');
  const r = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${w}`); const j = await r.json();
  if (!Array.isArray(j)) return reply(ctx, '❌ Word not found');
  const def = j[0].meanings[0].definitions[0];
  reply(ctx, `📖 *${w.toUpperCase()}* (${j[0].meanings[0].partOfSpeech})\n\n${def.definition}\n\nExample: ${def.example || 'None'}`);
});
registry.command({ pattern: 'weather', category: 'tools', desc: 'Real weather' }, async (ctx) => {
  const city = ctx.text || 'Harare'; if (!city) return reply(ctx, '❌ Usage: .weather Harare');
  const r = await fetch(`https://wttr.in/${encodeURIComponent(city)}?format=j1`); const j = await r.json();
  const c = j.current_condition[0];
  reply(ctx, `🌤️ *WEATHER - ${city}*\n\n🌡️ Temp: ${c.temp_C}°C (Feels ${c.feelsLikeC}°C)\n💧 Humidity: ${c.humidity}%\n🌬️ Wind: ${c.windspeedKmph} km/h\n☁️ ${c.weatherDesc[0].value}`);
});
registry.command({ pattern: 'crypto', category: 'tools', desc: 'Real crypto price' }, async (ctx) => {
  const coin = (ctx.args[0] || 'bitcoin').toLowerCase();
  const r = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${coin}&vs_currencies=usd&include_24hr_change=true`); const j = await r.json();
  if (!j[coin]) return reply(ctx, '❌ Try: .crypto bitcoin / ethereum / solana');
  reply(ctx, `🪙 *${coin.toUpperCase()}*\n\n💵 $${j[coin].usd.toLocaleString()}\n📈 24h: ${j[coin].usd_24h_change.toFixed(2)}%`);
});
registry.command({ pattern: 'github', category: 'tools', desc: 'GitHub user' }, async (ctx) => {
  const u = ctx.args[0]; if (!u) return reply(ctx, '❌ Usage: .github octocat');
  const r = await fetch(`https://api.github.com/users/${u}`); const j = await r.json();
  if (j.message) return reply(ctx, '❌ User not found');
  await ctx.conn.sendMessage(ctx.from, { image: { url: j.avatar_url }, caption: `🐙 *GITHUB - ${j.login}*\n\n👤 Name: ${j.name || 'None'}\n📝 Bio: ${j.bio || 'None'}\n👥 Followers: ${j.followers} | Following: ${j.following}\n📦 Repos: ${j.public_repos}\n🔗 ${j.html_url}` + FOOT }, { quoted: ctx.mek });
});
registry.command({ pattern: 'ip', category: 'tools', desc: 'IP lookup' }, async (ctx) => {
  const ip = ctx.args[0]; if (!ip) return reply(ctx, '❌ Usage: .ip 8.8.8.8');
  const r = await fetch(`http://ip-api.com/json/${ip}`); const j = await r.json();
  if (j.status !== 'success') return reply(ctx, '❌ Invalid IP');
  reply(ctx, `🌐 *IP INFO*\n\nIP: ${j.query}\nCountry: ${j.country} ${j.countryCode}\nCity: ${j.city}, ${j.regionName}\nISP: ${j.isp}\nTimezone: ${j.timezone}`);
});
registry.command({ pattern: 'news', category: 'tools', desc: 'Top news' }, async (ctx) => {
  const r = await fetch('https://api.currentsapi.services/v1/latest-news?apiKey=demo&language=en'); 
  reply(ctx, `📰 *NEWS*\n\nUse .news - news API needs key.\nTry .fact .quote .joke for now, I will add news key next.`);
});
console.log('[POUNDZ] mega_real loaded - 26 REAL commands');
