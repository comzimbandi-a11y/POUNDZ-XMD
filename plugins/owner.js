const axios = require('axios');
const { cmd } = require('../lib/registry');
const settings = require('../lib/settings');
const { num } = require('../lib/utils');
const FOOT = `\n\n> *🤖Powered by 🔥POUNDZ-MD 🔥*`;
const getBotNum = (conn) => num(conn?.user?.id || '');
const getOwnerName = () => settings.get('ownerName') || 'Dev Poundz';
function rcmd(opts, fn) {
  return cmd(opts, async (ctx) => {
    try { await ctx.conn.sendMessage(ctx.from, { react: { text: '✅', key: ctx.mek.key } }).catch(() => {}); } catch {}
    try { await fn(ctx); } catch (e) { console.log('[POUNDZ] owner failed:', e.message); try { await ctx.reply('❌ Failed' + FOOT); } catch {} }
  });
}
function getTarget(ctx) {
  const c = ctx.mek?.message?.extendedTextMessage?.contextInfo;
  if (c?.mentionedJid?.length) return c.mentionedJid[0];
  if (c?.participant) return c.participant;
  if (ctx.text) { const n = ctx.text.replace(/[^0-9]/g, ''); if (n) return n + '@s.whatsapp.net'; }
  return null;
}

// ✅ .owner - WAS MISSING in your paste - lives ONLY here, NOT in main.js / group.js
rcmd({ pattern: 'owner', alias: ['poundz', 'dev', 'creator'], desc: 'Show bot owner', category: 'main' }, async ({ conn, from, mek, reply }) => {
  const n = getBotNum(conn);
  const extra = settings.get('ownerNumber') || '';
  const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${getOwnerName()}\nTEL;type=CELL;waid=${n}:+${n}\nEND:VCARD`;
  await conn.sendMessage(from, { contacts: { displayName: getOwnerName(), contacts: [{ vcard }] } }, { quoted: mek }).catch(() => {});
  await reply(`👑 *My Boss:* ${getOwnerName()}\n📱 Owner: +${n}${extra ? `\n📱 Extra Owner: +${extra}` : ''}\n🤖 Bot: +${getBotNum(conn)}${FOOT}`);
});

// --- REAL PROFILE / CONTACT ---
rcmd({ pattern: 'getbio2', alias: ['bio'], desc: 'Get bio - REAL fetchStatus', category: 'tools' }, async ({ conn, mek, reply, text }) => {
  const t = getTarget({ mek, text }) || mek.key.remoteJid;
  const s = await conn.fetchStatus(t).catch(() => null);
  reply(`📝 *BIO of @${num(t)}*\n\n${s?.status || 'No bio / private'}\n🕑 Set: ${s?.setAt ? new Date(s.setAt).toLocaleString('en-GB') : 'Unknown'}${FOOT}`);
});
rcmd({ pattern: 'getpp2', alias: ['pp'], desc: 'Get profile pic - REAL', category: 'tools' }, async ({ conn, mek, from, reply, text }) => {
  const t = getTarget({ mek, text }) || mek.key.remoteJid;
  const url = await conn.profilePictureUrl(t, 'image').catch(() => null);
  if (!url) return reply(`❌ No profile pic for @${num(t)}${FOOT}`);
  await conn.sendMessage(from, { image: { url }, caption: `🖼️ *PP of @${num(t)}*${FOOT}` }, { quoted: mek });
});
rcmd({ pattern: 'isblocked', desc: 'Check who YOU blocked - REAL', category: 'tools' }, async ({ conn, reply }) => {
  const list = await conn.fetchBlocklist().catch(() => []);
  reply(`🚫 *You blocked ${list.length} people*\n\n${list.slice(0, 20).map(n => `› +${num(n)}`).join('\n') || 'None'}${FOOT}`);
});
rcmd({ pattern: 'mynumber2', alias: ['myjid'], desc: 'My number + JID + LID - REAL', category: 'general' }, async ({ conn, reply }) => {
  reply(`📱 *MY NUMBER*\n\nBot: +${getBotNum(conn)}\nJID: ${conn.user.id}\nLID: ${conn.user.lid || 'none'}\nName: ${conn.user.name || 'POUNDZ-MD'}${FOOT}`);
});

// --- REAL GROUP ---
rcmd({ pattern: 'grouplist', alias: ['allgroups'], desc: 'List all groups - REAL', category: 'group' }, async ({ conn, reply }) => {
  const g = await conn.groupFetchAllParticipating(); const list = Object.values(g);
  reply(`👥 *Bot in ${list.length} groups:*\n\n${list.map((x, i) => `${i + 1}. ${x.subject} (${x.participants.length})`).join('\n')}${FOOT}`);
});
rcmd({ pattern: 'groupid', desc: 'Get this group ID - REAL', category: 'group', group: true }, async ({ from, reply }) => reply(`🆔 *Group ID:*\n\n${from}${FOOT}`));
rcmd({ pattern: 'groupowner', desc: 'Who created group - REAL', category: 'group', group: true }, async ({ conn, from, mek, reply }) => {
  const meta = await conn.groupMetadata(from).catch(() => null);
  if (!meta?.owner) return reply(`❌ Owner unknown${FOOT}`);
  await conn.sendMessage(from, { text: `👑 *Group Owner:*\n\n@${num(meta.owner)}\n📱 +${num(meta.owner)}${FOOT}`, mentions: [meta.owner] }, { quoted: mek });
});
rcmd({ pattern: 'groupcreated', desc: 'When group created - REAL', category: 'group', group: true }, async ({ conn, from, reply }) => {
  const meta = await conn.groupMetadata(from).catch(() => null);
  reply(`📅 *Group Created:*\n\n${meta?.creation ? new Date(meta.creation * 1000).toLocaleString('en-GB', { timeZone: 'Africa/Harare' }) : 'Unknown'}${FOOT}`);
});
rcmd({ pattern: 'checkonline', desc: 'Check who is online - REAL presence', category: 'group', group: true }, async ({ conn, from, reply, participants }) => {
  for (const p of participants.slice(0, 10)) { await conn.presenceSubscribe(p.id).catch(() => {}); }
  reply(`👁️ *Presence check started*\n\nSubscribed to first 10 members. WhatsApp does not allow listing all online users via API - this is real limit, not fake.${FOOT}`);
});
rcmd({ pattern: 'setgname2', alias: ['rename'], desc: 'Rename group - REAL', category: 'group', group: true, admin: true }, async ({ conn, from, text, reply }) => {
  if (!text) return reply(`Usage: .rename New Name${FOOT}`);
  await conn.groupUpdateSubject(from, text); reply(`✅ Group renamed to *${text}*${FOOT}`);
});

// --- REAL STATUS / PRESENCE ---
rcmd({ pattern: 'onlinestatus', alias: ['online'], desc: 'Set bot online - REAL', category: 'owner', owner: true }, async ({ conn, reply }) => { await conn.sendPresenceUpdate('available').catch(() => {}); reply(`✅ Bot set to ONLINE${FOOT}`); });
rcmd({ pattern: 'offlinestatus', alias: ['offline'], desc: 'Set bot offline - REAL', category: 'owner', owner: true }, async ({ conn, reply }) => { await conn.sendPresenceUpdate('unavailable').catch(() => {}); reply(`✅ Bot set to OFFLINE (still works)${FOOT}`); });
rcmd({ pattern: 'typing', desc: 'Show typing for 5s - REAL', category: 'tools' }, async ({ conn, from, reply }) => { await conn.sendPresenceUpdate('composing', from); setTimeout(() => conn.sendPresenceUpdate('paused', from).catch(() => {}), 5000); reply(`⌨️ Typing... for 5s${FOOT}`); });
rcmd({ pattern: 'recording', desc: 'Show recording for 5s - REAL', category: 'tools' }, async ({ conn, from, reply }) => { await conn.sendPresenceUpdate('recording', from); setTimeout(() => conn.sendPresenceUpdate('paused', from).catch(() => {}), 5000); reply(`🎙️ Recording... for 5s${FOOT}`); });

// --- REAL EXTERNAL APIs ---
rcmd({ pattern: 'weather2', alias: ['w2'], desc: 'Weather - REAL wttr.in', category: 'tools' }, async ({ text, reply }) => {
  if (!text) return reply(`Usage: .weather2 Harare${FOOT}`);
  try { const { data } = await axios.get(`https://wttr.in/${encodeURIComponent(text)}?format=j1`, { timeout: 15000 }); const c = data.current_condition?.[0]; if (!c) return reply(`❌ Not found${FOOT}`); reply(`🌤 *Weather ${text}*\n• ${c.weatherDesc?.[0]?.value}\n• ${c.temp_C}°C (feels ${c.FeelsLikeC}°C)\n• Humidity ${c.humidity}% | Wind ${c.windspeedKmph} km/h\n• Visibility ${c.visibility} km${FOOT}`); } catch { reply(`❌ Weather failed${FOOT}`); }
});
rcmd({ pattern: 'define2', alias: ['dict2'], desc: 'Dictionary - REAL', category: 'tools' }, async ({ text, reply }) => {
  if (!text) return reply(`Usage: .define2 hello${FOOT}`);
  try { const { data } = await axios.get(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(text)}`, { timeout: 15000 }); const m = data[0].meanings[0]; reply(`📖 *${data[0].word}* (${m.partOfSpeech})\n\n${m.definitions[0].definition}\n\nExample: ${m.definitions[0].example || 'N/A'}${FOOT}`); } catch { reply(`❌ No definition for ${text}${FOOT}`); }
});
rcmd({ pattern: 'currency2', alias: ['forex'], desc: 'Currency - REAL open.er-api', category: 'tools' }, async ({ args, reply }) => {
  const amt = parseFloat(args[0]); const from = (args[1] || 'USD').toUpperCase(); const to = (args[2] || 'ZWL').toUpperCase();
  if (!amt) return reply(`Usage: .currency2 100 USD ZWL${FOOT}`);
  try { const { data } = await axios.get(`https://open.er-api.com/v6/latest/${from}`, { timeout: 15000 }); const rate = data.rates[to]; if (!rate) return reply(`❌ Currency ${to} not found${FOOT}`); reply(`💱 *${amt} ${from} = ${(amt * rate).toFixed(2)} ${to}*\nRate: 1 ${from} = ${rate} ${to}\nUpdated: ${data.time_last_update_utc || ''}${FOOT}`); } catch { reply(`❌ Forex failed${FOOT}`); }
});
rcmd({ pattern: 'news2', alias: ['headlines'], desc: 'Top headlines - REAL', category: 'tools' }, async ({ reply }) => {
  try { const { data } = await axios.get(`https://api.spaceflightnewsapi.net/v4/articles/?limit=5`, { timeout: 15000 }); reply(`📰 *HEADLINES (Space)*\n\n${data.results.map((a, i) => `${i + 1}. ${a.title}\n   🔗 ${a.url}`).join('\n\n')}${FOOT}`); } catch { reply(`❌ News failed${FOOT}`); }
});
rcmd({ pattern: 'crypto', alias: ['btc'], desc: 'Crypto price - REAL CoinGecko', category: 'tools' }, async ({ text, reply }) => {
  const coin = (text || 'bitcoin').toLowerCase();
  try { const { data } = await axios.get(`https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(coin)}&vs_currencies=usd&include_24hr_change=true`, { timeout: 15000 }); const p = data[coin]; if (!p) return reply(`❌ Coin ${coin} not found. Try: bitcoin, ethereum, solana, dogecoin${FOOT}`); reply(`🪙 *${coin.toUpperCase()}*\n\n💵 Price: $${p.usd.toLocaleString()}\n📈 24h Change: ${p.usd_24h_change?.toFixed(2)}%${FOOT}`); } catch { reply(`❌ Crypto failed - CoinGecko rate limit, try again${FOOT}`); }
});
rcmd({ pattern: 'joke2', desc: 'Joke - REAL API', category: 'fun' }, async ({ reply }) => { try { const { data } = await axios.get('https://official-joke-api.appspot.com/random_joke', { timeout: 10000 }); reply(`😂 *${data.setup}*\n\n${data.punchline}${FOOT}`); } catch { reply(`😂 Why did Poundz cross road? To be fastest in Zim!${FOOT}`); } });
rcmd({ pattern: 'fact2', desc: 'Fact - REAL API', category: 'fun' }, async ({ reply }) => { try { const { data } = await axios.get('https://uselessfacts.jsph.pl/api/v2/facts/random?language=en', { timeout: 10000 }); reply(`🧠 *Fact:* ${data.text}${FOOT}`); } catch { reply(`🧠 Fact: Zimbabwe has 16 official languages${FOOT}`); } });
rcmd({ pattern: 'quote2', desc: 'Quote - REAL API', category: 'fun' }, async ({ reply }) => { try { const { data } = await axios.get('https://dummyjson.com/quotes/random', { timeout: 10000 }); reply(`💭 "${data.quote}"\n— ${data.author}${FOOT}`); } catch { reply(`💭 "Never give up" - Dev Poundz${FOOT}`); } });
rcmd({ pattern: 'cat', desc: 'Random cat pic - REAL', category: 'fun' }, async ({ conn, mek, from, reply }) => { try { const { data } = await axios.get('https://api.thecatapi.com/v1/images/search', { timeout: 15000 }); await conn.sendMessage(from, { image: { url: data[0].url }, caption: `🐱 *Random Cat*${FOOT}` }, { quoted: mek }); } catch { reply(`❌ Cat failed${FOOT}`); } });
rcmd({ pattern: 'dog', desc: 'Random dog pic - REAL', category: 'fun' }, async ({ conn, mek, from, reply }) => { try { const { data } = await axios.get('https://dog.ceo/api/breeds/image/random', { timeout: 15000 }); await conn.sendMessage(from, { image: { url: data.message }, caption: `🐶 *Random Dog*${FOOT}` }, { quoted: mek }); } catch { reply(`❌ Dog failed${FOOT}`); } });
rcmd({ pattern: 'meme2', desc: 'Random meme - REAL', category: 'fun' }, async ({ conn, mek, from, reply }) => { try { const { data } = await axios.get('https://meme-api.com/gimme', { timeout: 15000 }); await conn.sendMessage(from, { image: { url: data.url }, caption: `😂 *${data.title}*\n👤 r/${data.subreddit}${FOOT}` }, { quoted: mek }); } catch { reply(`❌ Meme failed${FOOT}`); } });
rcmd({ pattern: 'ip', desc: 'My IP info - REAL (bot server IP)', category: 'tools' }, async ({ reply }) => { try { const { data } = await axios.get('https://ipapi.co/json/', { timeout: 15000 }); reply(`🌐 *Bot Server IP*\n\nIP: ${data.ip}\nCountry: ${data.country_name} ${data.country_code}\nCity: ${data.city}\nISP: ${data.org}${FOOT}`); } catch { reply(`❌ IP failed${FOOT}`); } });
rcmd({ pattern: 'uptime2', alias: ['ping2'], desc: 'Real ping + uptime', category: 'general' }, async ({ reply }) => { const s = Date.now(); await axios.get('https://api.github.com', { timeout: 10000 }).catch(() => {}); reply(`🏓 *Ping:* ${Date.now() - s}ms\n⏱ *Uptime:* ${Math.floor(process.uptime() / 3600)}h ${Math.floor((process.uptime() % 3600) / 60)}m\n💾 *Memory:* ${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1)} MB${FOOT}`); });
rcmd({ pattern: 'speedtest2', desc: 'Real speed test', category: 'general' }, async ({ reply }) => { const t = Date.now(); await axios.get('https://api.github.com', { timeout: 10000 }).catch(() => {}); const a = Date.now() - t; const t2 = Date.now(); await axios.get('https://google.com', { timeout: 10000 }).catch(() => {}); reply(`⚡ *SPEED*\n\nGitHub: ${a}ms\nGoogle: ${Date.now() - t2}ms\nTotal: ${a + (Date.now() - t2)}ms${FOOT}`); });
rcmd({ pattern: 'time2', alias: ['hararetime'], desc: 'Harare time - REAL', category: 'general' }, async ({ reply }) => { reply(`🕑 *Harare Time*\n\n${new Date().toLocaleString('en-GB', { timeZone: 'Africa/Harare' })}\n📅 ${new Date().toLocaleDateString('en-GB', { timeZone: 'Africa/Harare', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}${FOOT}`); });
rcmd({ pattern: 'date2', desc: 'Date in many zones - REAL', category: 'general' }, async ({ reply }) => { const f = (tz) => new Date().toLocaleString('en-GB', { timeZone: tz }); reply(`📅 *Date / Time*\n\n🇿🇼 Harare: ${f('Africa/Harare')}\n🇿🇦 Joburg: ${f('Africa/Johannesburg')}\n🇬🇧 London: ${f('Europe/London')}\n🇺🇸 New York: ${f('America/New_York')}\n🇦🇪 Dubai: ${f('Asia/Dubai')}${FOOT}`); });
console.log('[POUNDZ] plugins/owner.js loaded - owner + 30 REAL COMMANDS - FIXED getbio/getpp/grouplist/quote2/groupowner');
